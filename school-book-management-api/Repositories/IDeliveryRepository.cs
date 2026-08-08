using BookManagement.Entities;

namespace BookManagement.Repositories;

public interface IDeliveryRepository : IRepository<Delivery>
{
    Task<IEnumerable<Delivery>> GetAllWithClientsAsync();
}
