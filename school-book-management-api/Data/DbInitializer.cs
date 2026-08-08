using BookManagement.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (!await db.ClientCategories.AnyAsync())
        {
            var defaultCategories = new List<ClientCategory>
            {
                new() { Name = "School" },
                new() { Name = "College" },
                new() { Name = "Hospital" },
                new() { Name = "Veterinary" },
                new() { Name = "Showroom" },
                new() { Name = "University" },
                new() { Name = "Pharmacy" }
            };
            await db.ClientCategories.AddRangeAsync(defaultCategories);
            await db.SaveChangesAsync();
        }

        // Don't seed if data already exists
        if (await db.Books.AnyAsync() || await db.Clients.AnyAsync())
        {
            return;
        }

        // 1. Seed Books
        var books = new List<Book>
        {
            new() { Code = "BK-1001", Title = "Mathematics Textbook", Isbn = "978-81-234-0001-1", Class = "Class 5", Subject = "Mathematics", Medium = "English", Mrp = 120, Status = "Active" },
            new() { Code = "BK-1002", Title = "Science Explorer", Isbn = "978-81-234-0002-8", Class = "Class 6", Subject = "Science", Medium = "English", Mrp = 140, Status = "Active" },
            new() { Code = "BK-1003", Title = "Tamil Ilakkiyam", Isbn = "978-81-234-0003-5", Class = "Class 7", Subject = "Tamil", Medium = "Tamil", Mrp = 95, Status = "Active" },
            new() { Code = "BK-1004", Title = "Social Science", Isbn = "978-81-234-0004-2", Class = "Class 8", Subject = "Social Science", Medium = "English", Mrp = 155, Status = "Active" },
            new() { Code = "BK-1005", Title = "Hindi Vyakaran", Isbn = "978-81-234-0005-9", Class = "Class 5", Subject = "Hindi", Medium = "Hindi", Mrp = 90, Status = "Active" },
            new() { Code = "BK-1006", Title = "English Grammar", Isbn = "978-81-234-0006-6", Class = "Class 9", Subject = "English", Medium = "English", Mrp = 145, Status = "Active" },
            new() { Code = "BK-1007", Title = "Ganitha Kalvi", Isbn = "978-81-234-0007-3", Class = "Class 6", Subject = "Mathematics", Medium = "Tamil", Mrp = 110, Status = "Inactive" },
            new() { Code = "BK-1008", Title = "Physics Fundamentals", Isbn = "978-81-234-0008-0", Class = "Class 11", Subject = "Physics", Medium = "English", Mrp = 195, Status = "Active" },
            new() { Code = "BK-1009", Title = "Chemistry Basics", Isbn = "978-81-234-0009-7", Class = "Class 11", Subject = "Chemistry", Medium = "English", Mrp = 190, Status = "Active" },
            new() { Code = "BK-1010", Title = "Biology Guide", Isbn = "978-81-234-0010-3", Class = "Class 12", Subject = "Biology", Medium = "English", Mrp = 210, Status = "Active" }
        };
        await db.Books.AddRangeAsync(books);
        await db.SaveChangesAsync();

        // 2. Seed Clients (Unifying school list from Schools.jsx and Orders.jsx)
        var clients = new List<Client>
        {
            new() { Name = "St. Joseph School", Code = "SJS001", Category = "School", ContactPerson = "Fr. Thomas", Phone = "044-2345678", Email = "stjoseph@edu.in", City = "Chennai", Address = "12, School Road, Chennai", Status = "Active" },
            new() { Name = "Govt. High School", Code = "GHS002", Category = "School", ContactPerson = "Mr. Rajan", Phone = "0422-3456789", Email = "ghscbe@edu.in", City = "Coimbatore", Address = "1A, Town Hall, Coimbatore", Status = "Active" },
            new() { Name = "Apollo Hospital", Code = "APH003", Category = "Hospital", ContactPerson = "Dr. Suresh", Phone = "044-2222333", Email = "apollo@hospital.in", City = "Chennai", Address = "Greams Road, Chennai", Status = "Active" },
            new() { Name = "Madurai Veterinary College", Code = "MVC004", Category = "Veterinary", ContactPerson = "Dr. Priya", Phone = "0452-4567890", Email = "mvc@vet.in", City = "Madurai", Address = "Goripalayam, Madurai", Status = "Active" },
            new() { Name = "Maruti Showroom", Code = "MRS005", Category = "Showroom", ContactPerson = "Mr. Kumar", Phone = "0427-6789012", Email = "maruti@show.in", City = "Salem", Address = "NH-44 Bypass, Salem", Status = "Inactive" },
            new() { Name = "Anna University", Code = "ANU006", Category = "University", ContactPerson = "Dr. Sharma", Phone = "044-7890123", Email = "anna@univ.in", City = "Chennai", Address = "Guindy, Chennai", Status = "Active" },
            new() { Name = "Sunrise Academy", Code = "SRA007", Category = "School", ContactPerson = "Mrs. Lakshmi", Phone = "9876541003", Email = "sunrise@edu.in", City = "Chennai", Address = "3rd Block, Anna Nagar, Chennai", Status = "Active" },
            new() { Name = "Holy Cross School", Code = "HCS008", Category = "School", ContactPerson = "Sr. Beatrice", Phone = "9876541004", Email = "holycross@edu.in", City = "Trichy", Address = "Teppakulam, Trichy", Status = "Active" },
            new() { Name = "Rainbow Public School", Code = "RPS009", Category = "School", ContactPerson = "Mr. Amit", Phone = "9876541005", Email = "rainbow@edu.in", City = "Coimbatore", Address = "Peelamedu, Coimbatore", Status = "Active" },
            new() { Name = "Vidya Mandir", Code = "VMR010", Category = "School", ContactPerson = "Mrs. Chitra", Phone = "9876541006", Email = "vidya@edu.in", City = "Vellore", Address = "Gandhi Nagar, Vellore", Status = "Active" }
        };
        await db.Clients.AddRangeAsync(clients);
        await db.SaveChangesAsync();

        // 3. Seed Inventory matching books
        var inventories = new List<Inventory>
        {
            new() { BookId = books[0].Id, StockQty = 450, MaxStock = 100, Status = "Available" },
            new() { BookId = books[1].Id, StockQty = 80, MaxStock = 100, Status = "Low Stock" },
            new() { BookId = books[2].Id, StockQty = 0, MaxStock = 100, Status = "Out of Stock" },
            new() { BookId = books[3].Id, StockQty = 320, MaxStock = 100, Status = "Available" },
            new() { BookId = books[4].Id, StockQty = 60, MaxStock = 100, Status = "Low Stock" },
            new() { BookId = books[5].Id, StockQty = 210, MaxStock = 100, Status = "Available" },
            new() { BookId = books[6].Id, StockQty = 0, MaxStock = 100, Status = "Out of Stock" },
            new() { BookId = books[7].Id, StockQty = 175, MaxStock = 100, Status = "Available" },
            new() { BookId = books[8].Id, StockQty = 45, MaxStock = 100, Status = "Low Stock" },
            new() { BookId = books[9].Id, StockQty = 290, MaxStock = 100, Status = "Available" }
        };
        await db.Inventories.AddRangeAsync(inventories);
        await db.SaveChangesAsync();

        // Helper maps to resolve client IDs by name easily
        var clientMap = clients.ToDictionary(c => c.Name, c => c.Id);

        // 4. Seed Orders & Items
        var orders = new List<Order>
        {
            new()
            {
                OrderId = "ORD-1041",
                ClientId = clientMap["St. Joseph School"],
                Date = DateTime.SpecifyKind(new DateTime(2025, 07, 01), DateTimeKind.Utc),
                Status = "Approved",
                Items = new List<OrderItem>
                {
                    new() { BookTitle = "Mathematics Textbook", Quantity = 60, Mrp = 120 },
                    new() { BookTitle = "Science Explorer", Quantity = 60, Mrp = 140 }
                }
            },
            new()
            {
                OrderId = "ORD-1042",
                ClientId = clientMap["Govt. High School"],
                Date = DateTime.SpecifyKind(new DateTime(2025, 07, 02), DateTimeKind.Utc),
                Status = "Processing",
                Items = new List<OrderItem>
                {
                    new() { BookTitle = "Tamil Ilakkiyam", Quantity = 85, Mrp = 150 }
                }
            },
            new()
            {
                OrderId = "ORD-1043",
                ClientId = clientMap["Sunrise Academy"],
                Date = DateTime.SpecifyKind(new DateTime(2025, 07, 03), DateTimeKind.Utc),
                Status = "Pending",
                Items = new List<OrderItem>
                {
                    new() { BookTitle = "English Grammar", Quantity = 100, Mrp = 145 },
                    new() { BookTitle = "Social Science", Quantity = 100, Mrp = 165 }
                }
            },
            new()
            {
                OrderId = "ORD-1044",
                ClientId = clientMap["Holy Cross School"],
                Date = DateTime.SpecifyKind(new DateTime(2025, 07, 04), DateTimeKind.Utc),
                Status = "Approved",
                Items = new List<OrderItem>
                {
                    new() { BookTitle = "Hindi Vyakaran", Quantity = 60, Mrp = 90 }
                }
            },
            new()
            {
                OrderId = "ORD-1045",
                ClientId = clientMap["Rainbow Public School"],
                Date = DateTime.SpecifyKind(new DateTime(2025, 07, 05), DateTimeKind.Utc),
                Status = "Pending",
                Items = new List<OrderItem>
                {
                    new() { BookTitle = "Biology Guide", Quantity = 75, Mrp = 210 },
                    new() { BookTitle = "Chemistry Basics", Quantity = 70, Mrp = 100 }
                }
            },
            new()
            {
                OrderId = "ORD-1046",
                ClientId = clientMap["Vidya Mandir"],
                Date = DateTime.SpecifyKind(new DateTime(2025, 07, 06), DateTimeKind.Utc),
                Status = "Processing",
                Items = new List<OrderItem>
                {
                    new() { BookTitle = "Physics Fundamentals", Quantity = 90, Mrp = 195 }
                }
            }
        };

        foreach (var order in orders)
        {
            order.TotalBooks = order.Items.Sum(i => i.Quantity);
            order.Amount = order.Items.Sum(i => i.Quantity * i.Mrp);
        }

        await db.Orders.AddRangeAsync(orders);
        await db.SaveChangesAsync();

        // 5. Seed Deliveries
        var deliveries = new List<Delivery>
        {
            new()
            {
                DeliveryId = "DEL-2041",
                OrderId = "ORD-1041",
                ClientId = clientMap["St. Joseph School"],
                City = "Chennai",
                DispatchDate = DateTime.SpecifyKind(new DateTime(2025, 07, 03), DateTimeKind.Utc),
                DeliveryDate = DateTime.SpecifyKind(new DateTime(2025, 07, 05), DateTimeKind.Utc),
                Books = 120,
                Amount = 18400,
                Status = "Delivered",
                CreatedAt = DateTime.UtcNow
            },
            new()
            {
                DeliveryId = "DEL-2042",
                OrderId = "ORD-1042",
                ClientId = clientMap["Govt. High School"],
                City = "Coimbatore",
                DispatchDate = DateTime.SpecifyKind(new DateTime(2025, 07, 04), DateTimeKind.Utc),
                DeliveryDate = DateTime.SpecifyKind(new DateTime(2025, 07, 07), DateTimeKind.Utc),
                Books = 85,
                Amount = 12750,
                Status = "In Transit",
                CreatedAt = DateTime.UtcNow
            },
            new()
            {
                DeliveryId = "DEL-2043",
                OrderId = "ORD-1044",
                ClientId = clientMap["Holy Cross School"],
                City = "Trichy",
                DispatchDate = DateTime.SpecifyKind(new DateTime(2025, 07, 05), DateTimeKind.Utc),
                DeliveryDate = DateTime.SpecifyKind(new DateTime(2025, 07, 08), DateTimeKind.Utc),
                Books = 60,
                Amount = 9200,
                Status = "In Transit",
                CreatedAt = DateTime.UtcNow
            },
            new()
            {
                DeliveryId = "DEL-2044",
                OrderId = "ORD-1046",
                ClientId = clientMap["Vidya Mandir"],
                City = "Vellore",
                DispatchDate = DateTime.SpecifyKind(new DateTime(2025, 07, 06), DateTimeKind.Utc),
                DeliveryDate = DateTime.SpecifyKind(new DateTime(2025, 07, 09), DateTimeKind.Utc),
                Books = 90,
                Amount = 14500,
                Status = "Dispatched",
                CreatedAt = DateTime.UtcNow
            },
            new()
            {
                DeliveryId = "DEL-2045",
                OrderId = "ORD-1043",
                ClientId = clientMap["Sunrise Academy"],
                City = "Madurai",
                DispatchDate = DateTime.SpecifyKind(new DateTime(2025, 07, 07), DateTimeKind.Utc),
                DeliveryDate = DateTime.SpecifyKind(new DateTime(2025, 07, 11), DateTimeKind.Utc),
                Books = 200,
                Amount = 31000,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            }
        };
        await db.Deliveries.AddRangeAsync(deliveries);
        await db.SaveChangesAsync();

        // 6. Seed Invoices
        var invoices = new List<Invoice>
        {
            new() { InvoiceId = "INV-0081", OrderId = "ORD-1041", ClientId = clientMap["St. Joseph School"], Date = DateTime.SpecifyKind(new DateTime(2025, 07, 03), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 18), DateTimeKind.Utc), Amount = 18400, Paid = 18400, Balance = 0, Status = "Paid" },
            new() { InvoiceId = "INV-0082", OrderId = "ORD-1042", ClientId = clientMap["Govt. High School"], Date = DateTime.SpecifyKind(new DateTime(2025, 07, 04), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 19), DateTimeKind.Utc), Amount = 12750, Paid = 6000, Balance = 6750, Status = "Partial" },
            new() { InvoiceId = "INV-0083", OrderId = "ORD-1044", ClientId = clientMap["Holy Cross School"], Date = DateTime.SpecifyKind(new DateTime(2025, 07, 05), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 20), DateTimeKind.Utc), Amount = 9200, Paid = 0, Balance = 9200, Status = "Unpaid" },
            new() { InvoiceId = "INV-0084", OrderId = "ORD-1046", ClientId = clientMap["Vidya Mandir"], Date = DateTime.SpecifyKind(new DateTime(2025, 07, 06), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 21), DateTimeKind.Utc), Amount = 14500, Paid = 14500, Balance = 0, Status = "Paid" },
            new() { InvoiceId = "INV-0085", OrderId = "ORD-1043", ClientId = clientMap["Sunrise Academy"], Date = DateTime.SpecifyKind(new DateTime(2025, 07, 07), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 22), DateTimeKind.Utc), Amount = 31000, Paid = 15000, Balance = 16000, Status = "Partial" },
            new() { InvoiceId = "INV-0086", OrderId = "ORD-1045", ClientId = clientMap["Rainbow Public School"], Date = DateTime.SpecifyKind(new DateTime(2025, 07, 08), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 10), DateTimeKind.Utc), Amount = 22100, Paid = 0, Balance = 22100, Status = "Overdue" },
            new() { InvoiceId = "INV-0087", OrderId = "ORD-1040", ClientId = clientMap["St. Joseph School"], Date = DateTime.SpecifyKind(new DateTime(2025, 06, 20), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 05), DateTimeKind.Utc), Amount = 16800, Paid = 16800, Balance = 0, Status = "Paid" },
            new() { InvoiceId = "INV-0088", OrderId = "ORD-1039", ClientId = clientMap["Sunrise Academy"], Date = DateTime.SpecifyKind(new DateTime(2025, 06, 18), DateTimeKind.Utc), DueDate = DateTime.SpecifyKind(new DateTime(2025, 07, 03), DateTimeKind.Utc), Amount = 28500, Paid = 0, Balance = 28500, Status = "Overdue" }
        };
        await db.Invoices.AddRangeAsync(invoices);
        await db.SaveChangesAsync();
    }
}
