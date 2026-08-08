using BookManagement.DTOs;
using BookManagement.Services;
using Microsoft.AspNetCore.Mvc;

namespace BookManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InventoryController(IInventoryService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<InventoryDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<InventoryDto>> GetById(int id)
    {
        var i = await service.GetByIdAsync(id);
        return i is null ? NotFound() : Ok(i);
    }

    [HttpGet("book/{bookId}")]
    public async Task<ActionResult<InventoryDto>> GetByBookId(int bookId)
    {
        var i = await service.GetByBookIdAsync(bookId);
        return i is null ? NotFound() : Ok(i);
    }

    [HttpPut("{id}/maxstock")]
    public async Task<ActionResult<InventoryDto>> UpdateMaxStock(int id, UpdateInventoryDto dto)
    {
        var i = await service.UpdateMaxStockAsync(id, dto);
        return i is null ? NotFound() : Ok(i);
    }

    [HttpPut("{id}/stock")]
    public async Task<ActionResult<InventoryDto>> UpdateStock(int id, UpdateStockDto dto)
    {
        var i = await service.UpdateStockAsync(id, dto);
        return i is null ? NotFound() : Ok(i);
    }

    [HttpPost("{id}/reorder")]
    public async Task<ActionResult<InventoryDto>> Reorder(int id)
    {
        var i = await service.ReorderAsync(id);
        return i is null ? NotFound() : Ok(i);
    }

    [HttpPost("{id}/complete")]
    public async Task<ActionResult<InventoryDto>> Complete(int id)
    {
        var i = await service.CompleteReorderAsync(id);
        return i is null ? NotFound() : Ok(i);
    }
}
