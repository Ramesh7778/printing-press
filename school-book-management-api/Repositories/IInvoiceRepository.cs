using BookManagement.Entities;

namespace BookManagement.Repositories;

public interface IInvoiceRepository : IRepository<Invoice>
{
    Task<IEnumerable<Invoice>> GetAllWithClientsAsync();
}
