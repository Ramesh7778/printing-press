using BookManagement.DTOs;
using BookManagement.Services;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BookManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientCategoriesController(IClientCategoryService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClientCategoryDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpPost]
    public async Task<ActionResult<ClientCategoryDto>> Create(CreateClientCategoryDto dto)
    {
        var c = await service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetAll), c);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var success = await service.DeleteAsync(id);
        return success ? NoContent() : NotFound();
    }
}
