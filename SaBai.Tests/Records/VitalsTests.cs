using System.Net.Http.Json;
using System.Text.Json;
using SaBai.Tests.Support;

namespace SaBai.Tests.Records;

[ClassDataSource<AppFixture>(Shared = SharedType.PerTestSession)]
public sealed class VitalsTests(AppFixture fixture)
{
    [Test]
    public async Task BmiLimit_BlocksCreateAndEffectivePartialUpdates()
    {
        var client = fixture.CreateApiClient();
        await client.LoginAsync();
        var (_, visitId) = await RegisterAsync(client);
        var rejected = await client.PostAsJsonAsync("/vitals", new { visitId, height = 100m, weight = 60.01m }, ApiJson.Options);
        await Assert.That(rejected.StatusCode).IsEqualTo(HttpStatusCode.BadRequest);
        var created = await client.PostAsJsonAsync("/vitals", new { visitId, height = 100m, weight = 60m }, ApiJson.Options);
        await Assert.That(created.StatusCode).IsEqualTo(HttpStatusCode.Created);
        var body = await created.Content.ReadFromJsonAsync<JsonElement>(ApiJson.Options);
        var id = ClinicSetup.ReadGuid(body, "id");
        var byVisit = await client.PatchAsJsonAsync($"/visits/{visitId}/vitals", new { weight = 61m }, ApiJson.Options);
        await Assert.That(byVisit.StatusCode).IsEqualTo(HttpStatusCode.BadRequest);
        var byId = await client.PatchAsJsonAsync($"/vitals/{id}", new { height = 99m }, ApiJson.Options);
        await Assert.That(byId.StatusCode).IsEqualTo(HttpStatusCode.BadRequest);
        var unchanged = await client.GetFromJsonAsync<JsonElement>($"/vitals/{id}", ApiJson.Options);
        await Assert.That(unchanged.GetProperty("height").GetDecimal()).IsEqualTo(100m);
        await Assert.That(unchanged.GetProperty("weight").GetDecimal()).IsEqualTo(60m);
        var corrected = await client.PatchAsJsonAsync($"/vitals/{id}", new { height = 200m, weight = 100m }, ApiJson.Options);
        await Assert.That(corrected.StatusCode).IsEqualTo(HttpStatusCode.OK);
    }

    [Test]
    public async Task Create_ThenGet_ReturnsTemperature()
    {
        // Arrange
        var client = fixture.CreateApiClient();
        await client.LoginAsync();
        var (_, visitId) = await RegisterAsync(client);

        // Act
        var created = await client.PostAsJsonAsync(
            "/vitals",
            new { visitId, temperature = 36.6m },
            ApiJson.Options
        );
        var createdBody = await created.Content.ReadFromJsonAsync<JsonElement>(ApiJson.Options);
        var id = ClinicSetup.ReadGuid(createdBody, "id");
        var fetched = await client.GetAsync($"/vitals/{id}");
        var body = await fetched.Content.ReadFromJsonAsync<JsonElement>(ApiJson.Options);

        // Assert
        await Assert.That(created.StatusCode).IsEqualTo(HttpStatusCode.Created);
        await Assert.That(fetched.StatusCode).IsEqualTo(HttpStatusCode.OK);
        await Assert.That(body.GetProperty("temperature").GetDecimal()).IsEqualTo(36.6m);
    }

    [Test]
    public async Task ListByPatient_IncludesCreatedId()
    {
        // Arrange
        var client = fixture.CreateApiClient();
        await client.LoginAsync();
        var (patientId, visitId) = await RegisterAsync(client);
        var created = await client.PostAsJsonAsync(
            "/vitals",
            new { visitId, temperature = 36.6m },
            ApiJson.Options
        );
        created.EnsureSuccessStatusCode();
        var id = ClinicSetup.ReadGuid(
            await created.Content.ReadFromJsonAsync<JsonElement>(ApiJson.Options),
            "id"
        );

        // Act
        var listed = await client.GetAsync($"/patients/{patientId}/vitals");
        var items = await listed.Content.ReadFromJsonAsync<List<JsonElement>>(ApiJson.Options);

        // Assert
        await Assert.That(listed.StatusCode).IsEqualTo(HttpStatusCode.OK);
        await Assert.That(items!.Any(x => ClinicSetup.ReadGuid(x, "id") == id)).IsTrue();
    }

    [Test]
    public async Task Create_UnknownVisit_ReturnsNotFound()
    {
        // Arrange
        var client = fixture.CreateApiClient();
        await client.LoginAsync();

        // Act
        var response = await client.PostAsJsonAsync(
            "/vitals",
            new { visitId = ClinicSetup.MissingId, temperature = 36.6m },
            ApiJson.Options
        );

        // Assert
        await Assert.That(response.StatusCode).IsEqualTo(HttpStatusCode.NotFound);
    }

    [Test]
    public async Task GetByVisit_UnknownVisit_ReturnsNotFound()
    {
        // Arrange
        var client = fixture.CreateApiClient();
        await client.LoginAsync();

        // Act
        var response = await client.GetAsync($"/visits/{ClinicSetup.MissingId}/vitals");

        // Assert
        await Assert.That(response.StatusCode).IsEqualTo(HttpStatusCode.NotFound);
    }

    [Test]
    public async Task Patch_UnknownId_ReturnsNotFound()
    {
        // Arrange
        var client = fixture.CreateApiClient();
        await client.LoginAsync();

        // Act
        var response = await client.PatchAsJsonAsync(
            $"/vitals/{ClinicSetup.MissingId}",
            new { temperature = 37.1m },
            ApiJson.Options
        );

        // Assert
        await Assert.That(response.StatusCode).IsEqualTo(HttpStatusCode.NotFound);
    }

    [Test]
    public async Task Create_WithoutToken_ReturnsUnauthorized()
    {
        // Arrange
        var client = fixture.CreateApiClient();

        // Act
        var response = await client.PostAsJsonAsync(
            "/vitals",
            new { visitId = 1, temperature = 36.6m },
            ApiJson.Options
        );

        // Assert
        await Assert.That(response.StatusCode).IsEqualTo(HttpStatusCode.Unauthorized);
    }

    private static async Task<(Guid PatientId, Guid VisitId)> RegisterAsync(HttpClient client)
    {
        var suffix = ClinicSetup.Suffix();
        var villageId = await ClinicSetup.CreateVillageAsync(client, $"V{suffix}");
        return await ClinicSetup.RegisterPatientAsync(client, villageId, $"Vitals {suffix}");
    }
}
