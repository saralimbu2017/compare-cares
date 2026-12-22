require "spec_helper"

RSpec.describe "API v1 facilities" do
  let!(:facility) do
    create_aged_care(name: "Sunrise Aged Care", location: "Richmond", cost_cents: 1_500_000)
  end

  describe "GET /api/v1/facilities" do
    it "returns facilities matching suburb (case-insensitive)" do
      get "/api/v1/facilities?suburb=richmond"
      expect(last_response.status).to eq(200)
      expect(last_response.content_type).to include("application/json")
      body = JSON.parse(last_response.body)
      expect(body.map { |f| f["name"] }).to include("Sunrise Aged Care")
    end

    it "returns empty array when suburb has no facilities" do
      get "/api/v1/facilities?suburb=Nowhere"
      expect(last_response.status).to eq(200)
      expect(JSON.parse(last_response.body)).to eq([])
    end
  end

  describe "GET /api/v1/facilities/:id" do
    it "returns a single serialized facility" do
      get "/api/v1/facilities/#{facility.id}"
      expect(last_response.status).to eq(200)
      body = JSON.parse(last_response.body)
      expect(body["name"]).to eq("Sunrise Aged Care")
      expect(body["suburb"]).to eq("Richmond")
      expect(body["cost_cents"]).to eq(1_500_000)
      expect(body["services"]).to eq([])
    end

    it "returns 404 for an unknown id" do
      get "/api/v1/facilities/999999"
      expect(last_response.status).to eq(404)
    end
  end
end
