using BookManagement.Data;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Repositories;

public class Repository<T>(AppDbContext db) : IRepository<T> where T : class
{
    protected readonly AppDbContext _db = db;

    public async Task<IEnumerable<T>> GetAllAsync() => await _db.Set<T>().ToListAsync();

    public async Task<T?> GetByIdAsync(int id) => await _db.Set<T>().FindAsync(id);

    public async Task<T> CreateAsync(T entity)
    {
        _db.Set<T>().Add(entity);
        await _db.SaveChangesAsync();
        return entity;
    }

    public async Task<T> UpdateAsync(T entity)
    {
        _db.Set<T>().Update(entity);
        await _db.SaveChangesAsync();
        return entity;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var entity = await GetByIdAsync(id);
        if (entity is null) return false;
        _db.Set<T>().Remove(entity);
        await _db.SaveChangesAsync();
        return true;
    }
}
