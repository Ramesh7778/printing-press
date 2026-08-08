namespace BookManagement.DTOs;

public record ClientDto(int Id, string Name, string Code, string Category, string? ContactPerson, string? Phone, string? Email, string? City, string? Address, string Status);
public record CreateClientDto(string Name, string? Code, string Category, string? ContactPerson, string? Phone, string? Email, string? City, string? Address);
public record UpdateClientDto(string Name, string Code, string Category, string? ContactPerson, string? Phone, string? Email, string? City, string? Address, string Status);
