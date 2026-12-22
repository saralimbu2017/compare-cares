require "spec_helper"

RSpec.describe "API v1 suburbs" do
  before do
    create_aged_care(name: "Sunrise", location: "Richmond")
    create_aged_care(name: "Sunshine", location: "Richmond")
    create_aged_care(name: "Valley View", location: "Fitzroy")
  end

  describe "GET /api/v1/suburbs" do
    it "returns a JSON array of suburb name strings" do
      get "/api/v1/suburbs"
      expect(last_response.status).to eq(200)
      expect(last_response.content_type).to include("application/json")
      body = JSON.parse(last_response.body)
      expect(body).to be_an(Array)
      expect(body.first).to be_a(String)
    end

    it "deduplicates suburbs" do
      get "/api/v1/suburbs"
      body = JSON.parse(last_response.body)
      expect(body.count("Richmond")).to eq(1)
    end

    it "filters by name with ILIKE" do
      get "/api/v1/suburbs?name=rich"
      body = JSON.parse(last_response.body)
      expect(body).to include("Richmond")
      expect(body).not_to include("Fitzroy")
    end

    it "is case-insensitive on name filter" do
      get "/api/v1/suburbs?name=RICHMOND"
      body = JSON.parse(last_response.body)
      expect(body).to include("Richmond")
    end

    it "returns all suburbs when name param is omitted" do
      get "/api/v1/suburbs"
      body = JSON.parse(last_response.body)
      expect(body).to include("Richmond", "Fitzroy")
    end
  end
end
