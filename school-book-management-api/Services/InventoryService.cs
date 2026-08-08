using BookManagement.Data;
using BookManagement.DTOs;
using BookManagement.Entities;
using BookManagement.Repositories;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Services;

public class InventoryService(IInventoryRepository repo, AppDbContext db) : IInventoryService
{
    private async Task<int> GetDynamicMaxStockAsync(int bookId)
    {
        var title = await db.Inventories
            .Where(i => i.BookId == bookId)
            .Select(i => i.Book.Title)
            .FirstOrDefaultAsync();
            
        if (title is null) return 0;
        
        return await db.OrderItems
            .Where(oi => oi.IsReordered && oi.BookTitle == title)
            .SumAsync(oi => oi.Quantity);
    }

    private static InventoryDto ToDtoWithMaxStock(Inventory i, int maxStock) => new(
        i.Id,
        i.BookId,
        i.Book?.Code ?? "Unknown",
        i.Book?.Title ?? "Unknown Title",
        i.Book?.Class ?? "Unknown Class",
        i.Book?.Medium,
        i.StockQty,
        maxStock,
        i.Status,
        maxStock > 0 ? Math.Round((decimal)i.StockQty / maxStock * 100, 2) : 100
    );

    public async Task<IEnumerable<InventoryDto>> GetAllAsync()
    {
        var items = await repo.GetAllWithBooksAsync();
        
        var inProgressSums = await db.OrderItems
            .Where(oi => oi.IsReordered)
            .GroupBy(oi => oi.BookTitle)
            .Select(g => new { BookTitle = g.Key, Sum = g.Sum(oi => oi.Quantity) })
            .ToDictionaryAsync(x => x.BookTitle, x => x.Sum);

        return items.Select(i => {
            int dynamicMaxStock = 0;
            if (i.Book is not null && inProgressSums.TryGetValue(i.Book.Title, out int sum))
            {
                dynamicMaxStock = sum;
            }
            return ToDtoWithMaxStock(i, dynamicMaxStock);
        });
    }

    public async Task<InventoryDto?> GetByIdAsync(int id)
    {
        var items = await repo.GetAllWithBooksAsync();
        var i = items.FirstOrDefault(x => x.Id == id);
        if (i is null) return null;
        
        int dynamicMaxStock = await GetDynamicMaxStockAsync(i.BookId);
        return ToDtoWithMaxStock(i, dynamicMaxStock);
    }

    public async Task<InventoryDto?> GetByBookIdAsync(int bookId)
    {
        var i = await repo.GetByBookIdAsync(bookId);
        if (i is null) return null;
        
        int dynamicMaxStock = await GetDynamicMaxStockAsync(bookId);
        return ToDtoWithMaxStock(i, dynamicMaxStock);
    }

    public async Task<InventoryDto?> UpdateMaxStockAsync(int id, UpdateInventoryDto dto)
    {
        var items = await repo.GetAllWithBooksAsync();
        var i = items.FirstOrDefault(x => x.Id == id);
        if (i is null) return null;

        int dynamicMaxStock = await GetDynamicMaxStockAsync(i.BookId);
        return ToDtoWithMaxStock(i, dynamicMaxStock);
    }

    public async Task<InventoryDto?> UpdateStockAsync(int id, UpdateStockDto dto)
    {
        var items = await repo.GetAllWithBooksAsync();
        var i = items.FirstOrDefault(x => x.Id == id);
        if (i is null) return null;

        i.StockQty = dto.StockQty;
        i.Status = dto.Status;
        i.UpdatedAt = DateTime.UtcNow;

        await repo.UpdateAsync(i);

        if (i.Status != "In Progress" && i.Book is not null)
        {
            var orderItems = await db.OrderItems.Where(oi => oi.BookTitle == i.Book.Title).ToListAsync();
            foreach (var oi in orderItems)
            {
                oi.IsReordered = false;
                oi.IsCompleted = false;
            }
            await db.SaveChangesAsync();
        }

        int dynamicMaxStock = await GetDynamicMaxStockAsync(i.BookId);
        return ToDtoWithMaxStock(i, dynamicMaxStock);
    }

    public async Task<InventoryDto?> ReorderAsync(int id)
    {
        var items = await repo.GetAllWithBooksAsync();
        var i = items.FirstOrDefault(x => x.Id == id);
        if (i is null) return null;

        i.Status = "In Progress";
        i.UpdatedAt = DateTime.UtcNow;

        await repo.UpdateAsync(i);
        
        int dynamicMaxStock = await GetDynamicMaxStockAsync(i.BookId);
        return ToDtoWithMaxStock(i, dynamicMaxStock);
    }

    public async Task<InventoryDto?> CompleteReorderAsync(int id)
    {
        var items = await repo.GetAllWithBooksAsync();
        var i = items.FirstOrDefault(x => x.Id == id);
        if (i is null) return null;

        if (i.Book is null) return ToDtoWithMaxStock(i, 0);

        int dynamicMaxStock = await GetDynamicMaxStockAsync(i.BookId);

        // Fetch reordered items for this book title
        var reorderedItems = await db.OrderItems
            .Include(oi => oi.Order)
            .ThenInclude(o => o.Client)
            .Where(oi => oi.BookTitle == i.Book.Title && oi.IsReordered)
            .ToListAsync();

        bool wasStockZero = i.StockQty == 0;
        int stockToAdd = 0;

        foreach (var oi in reorderedItems)
        {
            oi.IsReordered = false;
            oi.IsCompleted = true;

            if (oi.Order?.Client?.Name == "My Orders")
            {
                oi.IsAssigned = true;
                stockToAdd += oi.Quantity;
            }
            else
            {
                if (wasStockZero)
                {
                    oi.IsAssigned = true;
                }
                else
                {
                    stockToAdd += oi.Quantity;
                }
            }
        }

        i.StockQty += stockToAdd;

        // Recalculate status
        if (i.StockQty <= 0)
        {
            i.Status = "Out of Stock";
        }
        else if (i.StockQty <= i.MaxStock * 0.2)
        {
            i.Status = "Low Stock";
        }
        else
        {
            i.Status = "Available";
        }

        i.UpdatedAt = DateTime.UtcNow;

        await repo.UpdateAsync(i);
        await db.SaveChangesAsync();

        return ToDtoWithMaxStock(i, 0);
    }

    private static void UpdateInventoryStatus(Inventory i)
    {
        if (i.Status == "In Progress") return; // don't override active printing job

        if (i.StockQty <= 0)
        {
            i.Status = "Out of Stock";
        }
        else if (i.StockQty <= i.MaxStock * 0.2) // 20% threshold for Low Stock
        {
            i.Status = "Low Stock";
        }
        else
        {
            i.Status = "Available";
        }
    }
}
