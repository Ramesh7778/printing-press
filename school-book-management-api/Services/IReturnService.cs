using System.Collections.Generic;
using System.Threading.Tasks;
using BookManagement.DTOs;

namespace BookManagement.Services;

public interface IReturnService
{
    Task<IEnumerable<ReturnDto>> GetAllAsync();
    Task<ReturnDto?> GetByIdAsync(int id);
    Task<ReturnDto> CreateAsync(CreateReturnDto dto);
    Task<bool> DeleteAsync(int id);
}
