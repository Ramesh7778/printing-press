using System.Collections.Generic;
using System.Threading.Tasks;
using BookManagement.DTOs;
using BookManagement.Services;
using Microsoft.AspNetCore.Mvc;

namespace BookManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReturnsController(IReturnService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ReturnDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<ReturnDto>> GetById(int id)
    {
        var r = await service.GetByIdAsync(id);
        return r is null ? NotFound() : Ok(r);
    }

    [HttpPost]
    public async Task<ActionResult<ReturnDto>> Create(CreateReturnDto dto)
    {
        var r = await service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = r.Id }, r);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var success = await service.DeleteAsync(id);
        return success ? NoContent() : NotFound();
    }
}
