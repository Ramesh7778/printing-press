using BookManagement.Data;
using BookManagement.DTOs;
using BookManagement.Entities;
using BookManagement.Repositories;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Services;

public class OrderService(IOrderRepository repo, IRepository<Client> clientRepo, AppDbContext db) : IOrderService
{
    private static OrderDto ToDto(Order o) => new(
        o.Id,
        o.OrderId,
        o.ClientId,
        o.Client?.Name ?? "Unknown Client",
        o.Client?.Phone,
        o.Date,
        o.TotalBooks,
        o.Amount,
        o.Status,
        o.Items.Select(i => new OrderItemDto(i.Id, i.BookTitle, i.Quantity, i.Mrp, i.Quantity * i.Mrp, i.IsReordered, i.IsCompleted, i.IsAssigned, i.PressCost)),
        o.PrintingPressId,
        o.PrintingPress?.Name
    );

    public async Task<IEnumerable<OrderDto>> GetAllAsync()
    {
        var orders = await repo.GetAllWithDetailsAsync();
        return orders.Select(ToDto);
    }

    public async Task<OrderDto?> GetByIdAsync(int id)
    {
        var o = await repo.GetByIdWithDetailsAsync(id);
        return o is null ? null : ToDto(o);
    }

    public async Task<OrderDto> CreateAsync(CreateOrderDto dto)
    {
        var client = await clientRepo.GetByIdAsync(dto.ClientId);
        var all = await repo.GetAllAsync();
        var prefix = dto.OrderType == "received" ? "REC" : "ORD";
        var orderId = $"{prefix}-{1040 + all.Count() + 1}";

        var order = new Order
        {
            OrderId = orderId,
            ClientId = dto.ClientId,
            PrintingPressId = dto.PrintingPressId,
            Status = dto.Status,
            Date = DateTime.UtcNow,
            Items = dto.Items.Select(i => new OrderItem
            {
                BookTitle = i.BookTitle,
                Quantity = i.Quantity,
                Mrp = i.Mrp,
                PressCost = i.PressCost
            }).ToList()
        };

        order.TotalBooks = order.Items.Sum(i => i.Quantity);
        order.Amount = order.Items.Sum(i => i.Quantity * i.Mrp);

        var created = await repo.CreateAsync(order);
        
        // Fetch again with details to populate client info and order items properly
        var result = await repo.GetByIdWithDetailsAsync(created.Id);
        return ToDto(result ?? created);
    }

    public async Task<OrderDto?> UpdateStatusAsync(int id, UpdateOrderStatusDto dto)
    {
        var order = await repo.GetByIdWithDetailsAsync(id);
        if (order is null) return null;

        order.Status = dto.Status;
        await repo.UpdateAsync(order);
        return ToDto(order);
    }

    public async Task<OrderDto?> UpdateAsync(int id, UpdateOrderDto dto)
    {
        var order = await repo.GetByIdWithDetailsAsync(id);
        if (order is null) return null;

        // Group new items by BookTitle to handle inputs
        var newItemsDict = dto.Items.ToDictionary(i => i.BookTitle);

        // 1. Identify deleted items (existed in order.Items but not in newItemsDict)
        var deletedItems = order.Items
            .Where(oldItem => !newItemsDict.ContainsKey(oldItem.BookTitle))
            .ToList();

        // Refund stock for deleted items if they were assigned
        foreach (var item in deletedItems)
        {
            if (item.IsAssigned)
            {
                var inventory = await db.Inventories
                    .Include(inv => inv.Book)
                    .FirstOrDefaultAsync(inv => inv.Book.Title == item.BookTitle);
                    
                if (inventory is not null)
                {
                    inventory.StockQty += item.Quantity;
                    
                    if (inventory.Status != "In Progress")
                    {
                        if (inventory.StockQty <= 0)
                            inventory.Status = "Out of Stock";
                        else if (inventory.StockQty <= inventory.MaxStock * 0.2)
                            inventory.Status = "Low Stock";
                        else
                            inventory.Status = "Available";
                    }
                    
                    inventory.UpdatedAt = DateTime.UtcNow;
                }
            }
            db.OrderItems.Remove(item);
        }

        // 2. Identify existing (modified/preserved) items and new items
        var updatedItems = new List<OrderItem>();
        foreach (var newItem in dto.Items)
        {
            var existingItem = order.Items.FirstOrDefault(oi => oi.BookTitle == newItem.BookTitle);
            if (existingItem is not null)
            {
                // If it existed, we preserve it, but update quantity and mrp if changed.
                if (existingItem.IsAssigned && existingItem.Quantity != newItem.Quantity)
                {
                    var inventory = await db.Inventories
                        .Include(inv => inv.Book)
                        .FirstOrDefaultAsync(inv => inv.Book.Title == existingItem.BookTitle);
                        
                    if (inventory is not null)
                    {
                        int diff = existingItem.Quantity - newItem.Quantity;
                        inventory.StockQty += diff;
                        
                        if (inventory.Status != "In Progress")
                        {
                            if (inventory.StockQty <= 0)
                                inventory.Status = "Out of Stock";
                            else if (inventory.StockQty <= inventory.MaxStock * 0.2)
                                inventory.Status = "Low Stock";
                            else
                                inventory.Status = "Available";
                        }
                        
                        inventory.UpdatedAt = DateTime.UtcNow;
                    }
                }

                existingItem.Quantity = newItem.Quantity;
                existingItem.Mrp = newItem.Mrp;
                existingItem.PressCost = newItem.PressCost;
                updatedItems.Add(existingItem);
            }
            else
            {
                // It is a new item
                var brandNewItem = new OrderItem
                {
                    BookTitle = newItem.BookTitle,
                    Quantity = newItem.Quantity,
                    Mrp = newItem.Mrp,
                    PressCost = newItem.PressCost,
                    IsAssigned = false,
                    IsCompleted = false,
                    IsReordered = false
                };
                updatedItems.Add(brandNewItem);
            }
        }

        order.ClientId = dto.ClientId;
        order.PrintingPressId = dto.PrintingPressId;
        order.Status = dto.Status;
        order.Items = updatedItems;

        order.TotalBooks = order.Items.Sum(i => i.Quantity);
        order.Amount = order.Items.Sum(i => i.Quantity * i.Mrp);

        await repo.UpdateAsync(order);
        
        var result = await repo.GetByIdWithDetailsAsync(id);
        return ToDto(result ?? order);
    }

    public async Task<bool> ReorderItemAsync(int orderId, int itemId)
    {
        var order = await repo.GetByIdWithDetailsAsync(orderId);
        if (order is null) return false;

        var item = order.Items.FirstOrDefault(i => i.Id == itemId);
        if (item is null) return false;

        item.IsReordered = true;
        item.IsCompleted = false;
        await repo.UpdateAsync(order);

        // Find inventory matching this book title
        var inventory = await db.Inventories
            .Include(inv => inv.Book)
            .FirstOrDefaultAsync(inv => inv.Book.Title == item.BookTitle);
            
        if (inventory is not null && inventory.Status != "In Progress")
        {
            inventory.Status = "In Progress";
            inventory.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
        }

        return true;
    }

    public async Task<string?> AssignItemAsync(int orderId, int itemId)
    {
        var order = await repo.GetByIdWithDetailsAsync(orderId);
        if (order is null) return "Order not found.";

        var item = order.Items.FirstOrDefault(i => i.Id == itemId);
        if (item is null) return "Order item not found.";

        if (item.IsAssigned) return "Item is already assigned.";

        // Find inventory matching this book title
        var inventory = await db.Inventories
            .Include(inv => inv.Book)
            .FirstOrDefaultAsync(inv => inv.Book.Title == item.BookTitle);
            
        if (inventory is null) return "Inventory record not found for this book.";

        if (inventory.StockQty < item.Quantity)
            return "Insufficient stock in inventory.";

        // Deduct stock
        inventory.StockQty -= item.Quantity;
        
        // Recalculate inventory status
        if (inventory.Status != "In Progress")
        {
            if (inventory.StockQty <= 0)
                inventory.Status = "Out of Stock";
            else if (inventory.StockQty <= inventory.MaxStock * 0.2)
                inventory.Status = "Low Stock";
            else
                inventory.Status = "Available";
        }
        
        inventory.UpdatedAt = DateTime.UtcNow;

        // Mark item as assigned and completed
        item.IsAssigned = true;
        item.IsCompleted = true;

        await repo.UpdateAsync(order);
        await db.SaveChangesAsync();

        return null; // Success
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var order = await repo.GetByIdWithDetailsAsync(id);
        if (order is null) return false;

        // Refund stock for assigned items
        foreach (var item in order.Items.Where(oi => oi.IsAssigned))
        {
            var inventory = await db.Inventories
                .Include(inv => inv.Book)
                .FirstOrDefaultAsync(inv => inv.Book.Title == item.BookTitle);
                
            if (inventory is not null)
            {
                inventory.StockQty += item.Quantity;
                
                if (inventory.Status != "In Progress")
                {
                    if (inventory.StockQty <= 0)
                        inventory.Status = "Out of Stock";
                    else if (inventory.StockQty <= inventory.MaxStock * 0.2)
                        inventory.Status = "Low Stock";
                    else
                        inventory.Status = "Available";
                }
                
                inventory.UpdatedAt = DateTime.UtcNow;
            }
        }

        await repo.DeleteAsync(id);
        return true;
    }
}
