using BookManagement.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BookManagement.Services;

public interface IClientCategoryService
{
    Task<IEnumerable<ClientCategoryDto>> GetAllAsync();
    Task<ClientCategoryDto> CreateAsync(CreateClientCategoryDto dto);
    Task<bool> DeleteAsync(int id);
}
