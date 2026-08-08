using BookManagement.DTOs;
using BookManagement.Entities;
using BookManagement.Repositories;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace BookManagement.Services;

public class ClientService(IClientRepository repo) : IClientService
{
    private static ClientDto ToDto(Client c) => new(c.Id, c.Name, c.Code, c.Category, c.ContactPerson, c.Phone, c.Email, c.City, c.Address, c.Status);

    public async Task<IEnumerable<ClientDto>> GetAllAsync() =>
        (await repo.GetAllAsync()).Select(ToDto);

    public async Task<ClientDto?> GetByIdAsync(int id)
    {
        var c = await repo.GetByIdAsync(id);
        return c is null ? null : ToDto(c);
    }

    public async Task<ClientDto> CreateAsync(CreateClientDto dto)
    {
        string generatedCode = dto.Code ?? "";
        if (string.IsNullOrWhiteSpace(generatedCode))
        {
            generatedCode = await GenerateClientCodeAsync(dto.Name);
        }
        var client = new Client { Name = dto.Name, Code = generatedCode, Category = dto.Category, ContactPerson = dto.ContactPerson, Phone = dto.Phone, Email = dto.Email, City = dto.City, Address = dto.Address };
        return ToDto(await repo.CreateAsync(client));
    }

    private async Task<string> GenerateClientCodeAsync(string name)
    {
        var allClients = await repo.GetAllAsync();
        int maxCode = 0;
        foreach (var c in allClients)
        {
            if (int.TryParse(c.Code, out int val))
            {
                if (val > maxCode)
                {
                    maxCode = val;
                }
            }
        }

        int nextNum = maxCode + 1;
        string code;
        do
        {
            code = nextNum.ToString("D3");
            nextNum++;
        } while (allClients.Any(c => c.Code == code));

        return code;
    }

    public async Task<ClientDto?> UpdateAsync(int id, UpdateClientDto dto)
    {
        var client = await repo.GetByIdAsync(id);
        if (client is null) return null;
        client.Name = dto.Name; client.Code = dto.Code; client.Category = dto.Category; client.ContactPerson = dto.ContactPerson; client.Phone = dto.Phone;
        client.Email = dto.Email; client.City = dto.City; client.Address = dto.Address; client.Status = dto.Status;
        return ToDto(await repo.UpdateAsync(client));
    }

    public async Task<bool> DeleteAsync(int id) => await repo.DeleteAsync(id);
}
