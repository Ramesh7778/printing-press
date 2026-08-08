using BookManagement.Data;
using BookManagement.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Repositories;

public class OrderRepository(AppDbContext db) : Repository<Order>(db), IOrderRepository
{
    public async Task<IEnumerable<Order>> GetAllWithDetailsAsync() =>
        await _db.Orders.Include(o => o.Client).Include(o => o.PrintingPress).Include(o => o.Items).ToListAsync();

    public async Task<Order?> GetByIdWithDetailsAsync(int id) =>
        await _db.Orders.Include(o => o.Client).Include(o => o.PrintingPress).Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id);
}
