RSpec.describe "GET /details/:id" do
  let!(:aged_care) do
    create_aged_care(name: "Lotus Retirement Home", location: "North Melbourne",
                     services: Service.where(name: %w[Food Gym]).to_a)
  end
  let(:geocode_url) { %r{maps\.googleapis\.com/maps/api/geocode/json} }

  around do |example|
    original = ENV["GOOGLE_MAPS_API_KEY"]
    ENV["GOOGLE_MAPS_API_KEY"] = "test-key"
    example.run
  ensure
    ENV["GOOGLE_MAPS_API_KEY"] = original
  end

  it "shows the facility with a map positioned from the Geocoding API" do
    stub_request(:get, geocode_url)
      .with(query: hash_including("address" => "North Melbourne", "key" => "test-key"))
      .to_return(
        status: 200,
        headers: { "Content-Type" => "application/json" },
        body: { results: [{ geometry: { location: { lat: -37.8, lng: 144.95 } } }] }.to_json
      )

    get "/details/#{aged_care.id}"

    expect(last_response.status).to eq(200)
    expect(last_response.body).to include("Lotus Retirement Home")
    expect(last_response.body).to include("addMap(144.95, -37.8)")
  end

  it "still shows the page when Google finds no location" do
    stub_request(:get, geocode_url).to_return(
      status: 200, headers: { "Content-Type" => "application/json" },
      body: { results: [], status: "ZERO_RESULTS" }.to_json
    )

    get "/details/#{aged_care.id}"

    expect(last_response.status).to eq(200)
    expect(last_response.body).to include("Map unavailable")
  end

  it "still shows the page when the Google API is down" do
    stub_request(:get, geocode_url).to_timeout

    get "/details/#{aged_care.id}"

    expect(last_response.status).to eq(200)
    expect(last_response.body).to include("Map unavailable")
  end

  it "does not call Google when no API key is configured" do
    ENV["GOOGLE_MAPS_API_KEY"] = nil

    get "/details/#{aged_care.id}"

    expect(last_response.status).to eq(200)
    expect(a_request(:get, geocode_url)).not_to have_been_made
  end

  it "returns 404 for an unknown facility" do
    get "/details/9999"
    expect(last_response.status).to eq(404)
  end
end
