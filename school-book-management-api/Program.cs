using BookManagement.Data;
using BookManagement.Middleware;
using BookManagement.Repositories;
using BookManagement.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(connectionString));

// Register generic repository and specific repositories
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
builder.Services.AddScoped<IBookRepository, BookRepository>();
builder.Services.AddScoped<IClientRepository, ClientRepository>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();
builder.Services.AddScoped<IDeliveryRepository, DeliveryRepository>();
builder.Services.AddScoped<IInvoiceRepository, InvoiceRepository>();

// Register services
builder.Services.AddScoped<IBookService, BookService>();
builder.Services.AddScoped<IClientService, ClientService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IInventoryService, InventoryService>();
builder.Services.AddScoped<IDeliveryService, DeliveryService>();
builder.Services.AddScoped<IInvoiceService, InvoiceService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IClientCategoryService, ClientCategoryService>();
builder.Services.AddScoped<IReturnService, ReturnService>();

builder.Services.AddControllers();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseCors("AllowAll");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// Automatically apply migrations and seed data on startup
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    
    // Ensure parent directory exists for SQLite database file
    var connStr = builder.Configuration.GetConnectionString("DefaultConnection");
    if (!string.IsNullOrEmpty(connStr))
    {
        var dbBuilder = new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder(connStr);
        var dataSource = dbBuilder.DataSource;
        if (!string.IsNullOrEmpty(dataSource))
        {
            var directory = Path.GetDirectoryName(Path.GetFullPath(dataSource));
            if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
            {
                Directory.CreateDirectory(directory);
            }
        }
    }

    // Apply EF Core Migrations
    await context.Database.MigrateAsync();

    // Seed 13 new books if they don't exist
    if (!await context.Books.AnyAsync(b => b.Code == "BK-1011"))
    {
        var newBooks = new List<BookManagement.Entities.Book>
        {
            new() { Code = "BK-1011", Title = "English Prose Guide", Isbn = "978-81-234-0011-0", Class = "Class 6", Subject = "English", Medium = "English", Mrp = 110, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1012", Title = "Science Workbook", Isbn = "978-81-234-0012-7", Class = "Class 6", Subject = "Science", Medium = "English", Mrp = 125, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1013", Title = "History of India", Isbn = "978-81-234-0013-4", Class = "Class 7", Subject = "Social Science", Medium = "English", Mrp = 140, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1014", Title = "Civics & Geography", Isbn = "978-81-234-0014-1", Class = "Class 7", Subject = "Social Science", Medium = "English", Mrp = 130, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1015", Title = "Computer Science Basics", Isbn = "978-81-234-0015-8", Class = "Class 8", Subject = "Computer Science", Medium = "English", Mrp = 175, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1016", Title = "Environmental Science", Isbn = "978-81-234-0016-5", Class = "Class 5", Subject = "Science", Medium = "English", Mrp = 95, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1017", Title = "Tamil Kavithaigal", Isbn = "978-81-234-0017-2", Class = "Class 8", Subject = "Tamil", Medium = "Tamil", Mrp = 105, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1018", Title = "Practical Physics", Isbn = "978-81-234-0018-9", Class = "Class 11", Subject = "Physics", Medium = "English", Mrp = 150, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1019", Title = "Practical Chemistry", Isbn = "978-81-234-0019-6", Class = "Class 11", Subject = "Chemistry", Medium = "English", Mrp = 150, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1020", Title = "Practical Biology", Isbn = "978-81-234-0020-2", Class = "Class 12", Subject = "Biology", Medium = "English", Mrp = 160, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1021", Title = "Advanced Mathematics", Isbn = "978-81-234-0021-9", Class = "Class 12", Subject = "Mathematics", Medium = "English", Mrp = 220, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1022", Title = "Moral Science", Isbn = "978-81-234-0022-6", Class = "Class 5", Subject = "Moral Science", Medium = "English", Mrp = 85, Status = "Active", CreatedAt = DateTime.UtcNow },
            new() { Code = "BK-1023", Title = "General Knowledge", Isbn = "978-81-234-0023-3", Class = "Class 8", Subject = "General Knowledge", Medium = "English", Mrp = 115, Status = "Active", CreatedAt = DateTime.UtcNow }
        };
        await context.Books.AddRangeAsync(newBooks);
        await context.SaveChangesAsync();
        Console.WriteLine("Successfully seeded 13 new books.");
    }

    // Ensure every book has an inventory record (self-healing after database truncation)
    var books = await context.Books.ToListAsync();
    var inventories = await context.Inventories.ToListAsync();
    var bookIdsWithInventory = inventories.Select(i => i.BookId).ToHashSet();
    
    var missingInventories = books
        .Where(b => !bookIdsWithInventory.Contains(b.Id))
        .Select(b => new BookManagement.Entities.Inventory
        {
            BookId = b.Id,
            StockQty = 0,
            MaxStock = 100,
            Status = "Out of Stock",
            UpdatedAt = DateTime.UtcNow
        })
        .ToList();
        
    if (missingInventories.Any())
    {
        await context.Inventories.AddRangeAsync(missingInventories);
        await context.SaveChangesAsync();
        Console.WriteLine($"Self-Healing: Created {missingInventories.Count} missing inventory records.");
    }

    // Seed mock data
    // await DbInitializer.SeedAsync(context);
}

app.Run();
