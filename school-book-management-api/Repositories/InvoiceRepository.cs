using BookManagement.Data;
using BookManagement.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Repositories;

public class InvoiceRepository(AppDbContext db) : Repository<Invoice>(db), IInvoiceRepository
{
    public async Task<IEnumerable<Invoice>> GetAllWithClientsAsync() =>
        await _db.Invoices.Include(i => i.Client).ToListAsync();
}
