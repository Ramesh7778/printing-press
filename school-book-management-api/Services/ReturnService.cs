using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BookManagement.Data;
using BookManagement.DTOs;
using BookManagement.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Services;

public class ReturnService(AppDbContext db) : IReturnService
{
    private static ReturnDto ToDto(Return r) => new(
        r.Id,
        r.ClientId,
        r.Client?.Name ?? "Unknown Client",
        r.BookId,
        r.Book?.Title ?? "Unknown Book",
        r.Quantity,
        r.Reason,
        r.RefundAmount,
        r.Date,
        r.OrderId,
        r.DcNumber,
        r.UnitCost
    );

    public async Task<IEnumerable<ReturnDto>> GetAllAsync()
    {
        var list = await db.Returns
            .Include(r => r.Client)
            .Include(r => r.Book)
            .OrderByDescending(r => r.Date)
            .ToListAsync();
        return list.Select(ToDto);
    }

    public async Task<ReturnDto?> GetByIdAsync(int id)
    {
        var r = await db.Returns
            .Include(r => r.Client)
            .Include(r => r.Book)
            .FirstOrDefaultAsync(x => x.Id == id);
        return r is null ? null : ToDto(r);
    }

    public async Task<ReturnDto> CreateAsync(CreateReturnDto dto)
    {
        var book = await db.Books.FindAsync(dto.BookId);
        if (book == null) throw new Exception("Book not found");

        var client = await db.Clients.FindAsync(dto.ClientId);
        if (client == null) throw new Exception("Client not found");

        var unitCost = dto.UnitCost is > 0 ? dto.UnitCost.Value : book.Mrp;
        var refundAmount = dto.Quantity * unitCost;

        var ret = new Return
        {
            ClientId = dto.ClientId,
            BookId = dto.BookId,
            Quantity = dto.Quantity,
            Reason = dto.Reason,
            RefundAmount = refundAmount,
            UnitCost = unitCost,
            OrderId = dto.OrderId,
            DcNumber = dto.DcNumber,
            Date = DateTime.UtcNow
        };

        // Reflect Stock Level if NOT Damage
        if (dto.Reason?.Trim().Equals("Damage", StringComparison.OrdinalIgnoreCase) == false)
        {
            var inventory = await db.Inventories.FirstOrDefaultAsync(i => i.BookId == dto.BookId);
            if (inventory != null)
            {
                inventory.StockQty += dto.Quantity;
                inventory.UpdatedAt = DateTime.UtcNow;

                // Self-healing or updating status based on stock level
                if (inventory.Status != "In Progress")
                {
                    if (inventory.StockQty <= 0)
                        inventory.Status = "Out of Stock";
                    else if (inventory.StockQty <= inventory.MaxStock * 0.2)
                        inventory.Status = "Low Stock";
                    else
                        inventory.Status = "Available";
                }
            }
        }

        db.Returns.Add(ret);
        await db.SaveChangesAsync();

        // Reload to include navigation properties for the DTO
        var created = await db.Returns
            .Include(r => r.Client)
            .Include(r => r.Book)
            .FirstAsync(r => r.Id == ret.Id);

        return ToDto(created);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var ret = await db.Returns.FindAsync(id);
        if (ret == null) return false;

        // If the return is deleted, do we revert the stock change?
        // Let's revert if the original reason wasn't Damage
        if (ret.Reason?.Trim().Equals("Damage", StringComparison.OrdinalIgnoreCase) == false)
        {
            var inventory = await db.Inventories.FirstOrDefaultAsync(i => i.BookId == ret.BookId);
            if (inventory != null)
            {
                inventory.StockQty = Math.Max(0, inventory.StockQty - ret.Quantity);
                inventory.UpdatedAt = DateTime.UtcNow;

                if (inventory.Status != "In Progress")
                {
                    if (inventory.StockQty <= 0)
                        inventory.Status = "Out of Stock";
                    else if (inventory.StockQty <= inventory.MaxStock * 0.2)
                        inventory.Status = "Low Stock";
                    else
                        inventory.Status = "Available";
                }
            }
        }

        db.Returns.Remove(ret);
        await db.SaveChangesAsync();
        return true;
    }
}
