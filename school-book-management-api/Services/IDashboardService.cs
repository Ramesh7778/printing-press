using BookManagement.DTOs;

namespace BookManagement.Services;

public interface IDashboardService
{
    Task<DashboardStatsDto> GetStatsAsync();
}
