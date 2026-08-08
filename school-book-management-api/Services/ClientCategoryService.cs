using BookManagement.DTOs;
using BookManagement.Entities;
using BookManagement.Repositories;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BookManagement.Services;

public class ClientCategoryService(IRepository<ClientCategory> repo) : IClientCategoryService
{
    public async Task<IEnumerable<ClientCategoryDto>> GetAllAsync()
    {
        var cats = await repo.GetAllAsync();
        return cats.Select(c => new ClientCategoryDto(c.Id, c.Name));
    }

    public async Task<ClientCategoryDto> CreateAsync(CreateClientCategoryDto dto)
    {
        var cat = new ClientCategory { Name = dto.Name };
        var created = await repo.CreateAsync(cat);
        return new ClientCategoryDto(created.Id, created.Name);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        return await repo.DeleteAsync(id);
    }
}
