namespace BookManagement.DTOs;

public record BookDto(int Id, string Code, string Title, string? Isbn, string Class, string Subject, string? Medium, decimal Mrp, string Status);
public record CreateBookDto(string Title, string? Isbn, string Class, string Subject, string? Medium, decimal Mrp, string Status = "Active");
public record UpdateBookDto(string Title, string? Isbn, string Class, string Subject, string? Medium, decimal Mrp, string Status);
