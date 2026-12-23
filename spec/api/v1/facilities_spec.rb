require "spec_helper"
require_relative "../../../main"

RSpec.describe "API v1 facilities" do
  describe "GET /api/v1/facilities" do
    before do
      create_aged_care(name: "Sunrise Aged Care", location: "Richmond", cost_cents: 1_500_000)
    end

    it "returns the suburb's facilities ordered by name, ignoring case" do
      create_aged_care(name: "Alpine Lodge", location: "richmond")
      get "/api/v1/facilities?suburb=Richmond"
      expect(last_response.status).to eq(200)
      body = JSON.parse(last_response.body)
      expect(body["facilities"].map { |f| f["name"] }).to eq(["Alpine Lodge", "Sunrise Aged Care"])
    end

    it "returns 400 with an error body when suburb is blank or missing" do
      get "/api/v1/facilities"
      expect(last_response.status).to eq(400)
      body = JSON.parse(last_response.body)
      expect(body.dig("error", "code")).to eq("missing_parameter")
      expect(body.dig("error", "message")).to eq("suburb is required")
    end

    it "returns exactly the nine Facility fields" do
      get "/api/v1/facilities?suburb=Richmond"
      body = JSON.parse(last_response.body)
      expect(body["facilities"].first.keys).to match_array(
        %w[id name suburb street_address image_url rating cost_cents currency services]
      )
    end
  end

  describe "GET /api/v1/facilities/:id" do
    it "returns 200 with the facility and its services" do
      food = Service.find_by!(name: "Food")
      facility = create_aged_care(name: "Sunrise Aged Care", location: "Richmond", services: [food])
      get "/api/v1/facilities/#{facility.id}"
      expect(last_response.status).to eq(200)
      body = JSON.parse(last_response.body)
      expect(body["id"]).to eq(facility.id)
      expect(body["name"]).to eq("Sunrise Aged Care")
      expect(body["services"]).to eq(["Food"])
    end

    it "returns JSON 404 for unknown and malformed ids" do
      ["/api/v1/facilities/999999", "/api/v1/facilities/abc", "/api/v1/facilities/1abc"].each do |path|
        get path
        expect(last_response.status).to eq(404)
        body = JSON.parse(last_response.body)
        expect(body.dig("error", "code")).to eq("not_found")
        expect(body.dig("error", "message")).to eq("Not found")
      end
    end
  end
end
