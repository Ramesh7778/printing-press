using BookManagement.Entities;

namespace BookManagement.Repositories;

public interface IInventoryRepository : IRepository<Inventory>
{
    Task<IEnumerable<Inventory>> GetAllWithBooksAsync();
    Task<Inventory?> GetByBookIdAsync(int bookId);
}
