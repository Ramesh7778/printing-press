using BookManagement.DTOs;
using BookManagement.Entities;
using BookManagement.Repositories;

namespace BookManagement.Services;

public class BookService(IBookRepository repo, IRepository<Inventory> inventoryRepo) : IBookService
{
    private static BookDto ToDto(Book b) => new(b.Id, b.Code, b.Title, b.Isbn, b.Class, b.Subject, b.Medium, b.Mrp, b.Status);

    public async Task<IEnumerable<BookDto>> GetAllAsync() =>
        (await repo.GetAllAsync()).Select(ToDto);

    public async Task<BookDto?> GetByIdAsync(int id)
    {
        var b = await repo.GetByIdAsync(id);
        return b is null ? null : ToDto(b);
    }

    public async Task<BookDto> CreateAsync(CreateBookDto dto)
    {
        var all = await repo.GetAllAsync();
        var code = $"BK-{1000 + all.Count() + 1}";
        var book = new Book { Code = code, Title = dto.Title, Isbn = dto.Isbn, Class = dto.Class, Subject = dto.Subject, Medium = dto.Medium, Mrp = dto.Mrp, Status = dto.Status };
        var created = await repo.CreateAsync(book);

        // Auto-create inventory record for the new book
        var inventory = new Inventory
        {
            BookId = created.Id,
            StockQty = 0,
            MaxStock = 100,
            Status = "Out of Stock",
            UpdatedAt = DateTime.UtcNow
        };
        await inventoryRepo.CreateAsync(inventory);

        return ToDto(created);
    }

    public async Task<BookDto?> UpdateAsync(int id, UpdateBookDto dto)
    {
        var book = await repo.GetByIdAsync(id);
        if (book is null) return null;
        book.Title = dto.Title; book.Isbn = dto.Isbn; book.Class = dto.Class;
        book.Subject = dto.Subject; book.Medium = dto.Medium; book.Mrp = dto.Mrp; book.Status = dto.Status;
        return ToDto(await repo.UpdateAsync(book));
    }

    public async Task<bool> DeleteAsync(int id) => await repo.DeleteAsync(id);
}
