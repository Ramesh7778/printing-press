using BookManagement.Data;
using BookManagement.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Repositories;

public class DeliveryRepository(AppDbContext db) : Repository<Delivery>(db), IDeliveryRepository
{
    public async Task<IEnumerable<Delivery>> GetAllWithClientsAsync() =>
        await _db.Deliveries.Include(d => d.Client).ToListAsync();
}
