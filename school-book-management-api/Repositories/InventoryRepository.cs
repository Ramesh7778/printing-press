using BookManagement.Data;
using BookManagement.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Repositories;

public class InventoryRepository(AppDbContext db) : Repository<Inventory>(db), IInventoryRepository
{
    public async Task<IEnumerable<Inventory>> GetAllWithBooksAsync() =>
        await _db.Inventories.Include(i => i.Book).ToListAsync();

    public async Task<Inventory?> GetByBookIdAsync(int bookId) =>
        await _db.Inventories.Include(i => i.Book).FirstOrDefaultAsync(i => i.BookId == bookId);
}
