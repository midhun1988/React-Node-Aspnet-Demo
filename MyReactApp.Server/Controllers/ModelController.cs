using System.Data;
using System.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;
using MyReactApp.Server.Models;

[ApiController]
[Route("api/[controller]")]
public class ModelController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public ModelController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpGet]
    public async Task<IActionResult> GetModels()
    {
        var models = new List<InventoryModel>();
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "SELECT [MdlCode], [MdlDesc] FROM [dbInventory].[dbo].[tblModel] ORDER BY [MdlCode]",
            connection))
        {
            await connection.OpenAsync();
            using SqlDataReader reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                models.Add(new InventoryModel
                {
                    MdlCode = reader.GetInt64(0),
                    MdlDesc = reader.GetString(1)
                });
            }
        }

        return Ok(models);
    }

    [HttpGet("{mdlCode:long}")]
    public async Task<IActionResult> GetModelByCode(long mdlCode)
    {
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "SELECT [MdlCode], [MdlDesc] FROM [dbInventory].[dbo].[tblModel] WHERE [MdlCode] = @MdlCode",
            connection))
        {
            command.Parameters.Add("@MdlCode", SqlDbType.BigInt).Value = mdlCode;

            await connection.OpenAsync();
            using SqlDataReader reader = await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                return NotFound();
            }

            var model = new InventoryModel
            {
                MdlCode = reader.GetInt64(0),
                MdlDesc = reader.GetString(1)
            };

            return Ok(model);
        }
    }

    [HttpPost]
    public async Task<IActionResult> AddModel(InventoryModel model)
    {
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "INSERT INTO [dbInventory].[dbo].[tblModel] ([MdlDesc]) VALUES (@MdlDesc)",
            connection))
        {
            command.Parameters.Add("@MdlCode", SqlDbType.BigInt).Value = model.MdlCode;
            command.Parameters.Add("@MdlDesc", SqlDbType.NVarChar, 50).Value = model.MdlDesc;

            await connection.OpenAsync();
            await command.ExecuteNonQueryAsync();
        }

        return CreatedAtAction(nameof(GetModelByCode), new { mdlCode = model.MdlCode }, model);
    }

    [HttpPut("{mdlCode:long}")]
    public async Task<IActionResult> UpdateModel(long mdlCode, InventoryModel model)
    {
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "UPDATE [dbInventory].[dbo].[tblModel] SET [MdlDesc] = @MdlDesc WHERE [MdlCode] = @MdlCode",
            connection))
        {
            command.Parameters.Add("@MdlCode", SqlDbType.BigInt).Value = mdlCode;
            command.Parameters.Add("@MdlDesc", SqlDbType.NVarChar, 50).Value = model.MdlDesc;

            await connection.OpenAsync();
            int rowsAffected = await command.ExecuteNonQueryAsync();

            if (rowsAffected == 0)
            {
                return NotFound();
            }
        }

        model.MdlCode = mdlCode;
        return Ok(model);
    }

    [HttpDelete("{mdlCode:long}")]
    public async Task<IActionResult> DeleteModel(long mdlCode)
    {
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        using (SqlCommand command = new SqlCommand(
            "DELETE FROM [dbInventory].[dbo].[tblModel] WHERE [MdlCode] = @MdlCode",
            connection))
        {
            command.Parameters.Add("@MdlCode", SqlDbType.BigInt).Value = mdlCode;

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
