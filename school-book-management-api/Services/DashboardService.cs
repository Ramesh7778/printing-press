using BookManagement.Data;
using BookManagement.DTOs;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Services;

public class DashboardService(AppDbContext db) : IDashboardService
{
    public async Task<DashboardStatsDto> GetStatsAsync()
    {
        var now = DateTime.UtcNow;

        // Client stats
        var clientTotal = await db.Clients.CountAsync();
        var clientActive = await db.Clients.CountAsync(c => c.Status == "Active");
        var clientInactive = await db.Clients.CountAsync(c => c.Status == "Inactive");
        var categoriesCount = await db.Clients
            .Select(c => c.Category)
            .Distinct()
            .CountAsync();

        var clients = new ClientStatsDto(clientTotal, clientActive, clientInactive, categoriesCount);

        // Book stats
        var bookTotal = await db.Books.CountAsync();
        var bookActive = await db.Books.CountAsync(b => b.Status == "Active");
        var avgMrp = bookTotal > 0 ? (await db.Books.Select(b => b.Mrp).ToListAsync()).Average() : 0;

        var books = new BookStatsDto(bookTotal, bookActive, Math.Round(avgMrp, 2));

        // Inventory stats
        var invTotal = await db.Inventories.CountAsync();
        var invAvailable = await db.Inventories.CountAsync(i => i.Status == "Available");
        var invLowStock = await db.Inventories.CountAsync(i => i.Status == "Low Stock");
        var invOutOfStock = await db.Inventories.CountAsync(i => i.Status == "Out of Stock");
        var invInProgress = await db.Inventories.CountAsync(i => i.Status == "In Progress");

        var inventory = new InventoryStatsDto(invTotal, invAvailable, invLowStock, invOutOfStock, invInProgress);

        // Order stats
        var orderTotal = await db.Orders.CountAsync();
        var orderPending = await db.Orders.CountAsync(o => o.Status == "Pending");
        var orderProcessing = await db.Orders.CountAsync(o => o.Status == "Processing");
        var orderApproved = await db.Orders.CountAsync(o => o.Status == "Approved");
        var orderCancelled = await db.Orders.CountAsync(o => o.Status == "Cancelled");

        var orders = new OrderStatsDto(orderTotal, orderPending, orderProcessing, orderApproved, orderCancelled);

        // Delivery stats
        var delTotal = await db.Deliveries.CountAsync();
        var delPending = await db.Deliveries.CountAsync(d => d.Status == "Pending");
        var delDispatched = await db.Deliveries.CountAsync(d => d.Status == "Dispatched");
        var delInTransit = await db.Deliveries.CountAsync(d => d.Status == "In Transit");
        var delDelivered = await db.Deliveries.CountAsync(d => d.Status == "Delivered");
        var delReturned = await db.Deliveries.CountAsync(d => d.Status == "Returned");

        var deliveries = new DeliveryStatsDto(delTotal, delPending, delDispatched, delInTransit, delDelivered, delReturned);

        // Invoice stats
        var totalInvoiced = await db.Invoices.AnyAsync() ? (await db.Invoices.Select(i => i.Amount).ToListAsync()).Sum() : 0;
        var totalCollected = await db.Invoices.AnyAsync() ? (await db.Invoices.Select(i => i.Paid).ToListAsync()).Sum() : 0;
        var totalOutstanding = await db.Invoices.AnyAsync() ? (await db.Invoices.Select(i => i.Balance).ToListAsync()).Sum() : 0;
        var overdueCount = await db.Invoices.CountAsync(i => i.Status != "Paid" && i.Balance > 0 && i.DueDate < now);

        // Deduct Returned Books value from Revenue
        var totalReturned = await db.Returns.AnyAsync() ? (await db.Returns.Select(r => r.RefundAmount).ToListAsync()).Sum() : 0;
        var netRevenue = Math.Max(0, totalInvoiced - totalReturned);

        var invoices = new InvoiceStatsDto(netRevenue, totalCollected, totalOutstanding, overdueCount);

        return new DashboardStatsDto(clients, books, inventory, orders, deliveries, invoices);
    }
}
