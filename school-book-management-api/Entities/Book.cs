namespace BookManagement.Entities;

public class Book
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Isbn { get; set; }
    public string Class { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string? Medium { get; set; }
    public decimal Mrp { get; set; }
    public string Status { get; set; } = "Active";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
