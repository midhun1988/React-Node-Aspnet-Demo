using Microsoft.AspNetCore.Mvc;
using System.Data.SqlClient;
using MyReactApp.Server.Models; 

[ApiController]
[Route("api/[controller]")]
public class CategoryController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public CategoryController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpGet]
    public async Task<IActionResult> GetCategory()
    {
        var category = new List<Category>();
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        {
            // Your specific SQL Query
            string sql = "SELECT TOP (1000) [CatCode]       ,[Descript]       ,[Seq]   FROM [dbo].[tblCategory]";

            using (SqlCommand command = new SqlCommand(sql, connection))
            {
                await connection.OpenAsync();
                using (SqlDataReader reader = await command.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        category.Add(new Category
                        {
                            CatCode = reader.GetString(0),
                            Descript = reader.GetString(1),
                            Seq = reader.GetInt32(2)
                        });
                       
                    }
                }
            }
        }
        return Ok(category);
    }

    [HttpPost]
    public async Task<IActionResult> AddCategory(Category category)
    {
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "INSERT INTO [dbo].[tblCategory] ([CatCode], [Descript], [Seq]) VALUES (@CatCode, @Descript, @Seq)",
            connection))
        {
            command.Parameters.AddWithValue("@CatCode", category.CatCode);
            command.Parameters.AddWithValue("@Descript", category.Descript);
            command.Parameters.AddWithValue("@Seq", category.Seq);

            await connection.OpenAsync();
            await command.ExecuteNonQueryAsync();
        }

        return CreatedAtAction(nameof(GetCategory), new { catCode = category.CatCode }, category);
    }

    [HttpPut("{catCode}")]
    public async Task<IActionResult> UpdateCategory(string catCode, Category category)
    {
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "UPDATE [dbo].[tblCategory] SET [Descript] = @Descript, [Seq] = @Seq WHERE [CatCode] = @CatCode",
            connection))
        {
            command.Parameters.AddWithValue("@CatCode", catCode);
            command.Parameters.AddWithValue("@Descript", category.Descript);
            command.Parameters.AddWithValue("@Seq", category.Seq);

            await connection.OpenAsync();
            int rowsAffected = await command.ExecuteNonQueryAsync();

            if (rowsAffected == 0)
            {
                return NotFound();
            }
        }

        category.CatCode = catCode;
        return Ok(category);
    }

    [HttpDelete("{catCode}")]
    public async Task<IActionResult> DeleteCategory(string catCode)
    {
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "DELETE FROM [dbo].[tblCategory] WHERE [CatCode] = @CatCode",
            connection))
        {
            command.Parameters.AddWithValue("@CatCode", catCode);

            await connection.OpenAsync();
            int rowsAffected = await command.ExecuteNonQueryAsync();

            if (rowsAffected == 0)
            {
                return NotFound();
            }
        }

        return NoContent();
    }
}