using BookManagement.Data;
using BookManagement.Entities;

namespace BookManagement.Repositories;

public class ClientRepository(AppDbContext db) : Repository<Client>(db), IClientRepository
{
}
