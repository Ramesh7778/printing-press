using BookManagement.Data;
using BookManagement.Entities;

namespace BookManagement.Repositories;

public class BookRepository(AppDbContext db) : Repository<Book>(db), IBookRepository
{
}
