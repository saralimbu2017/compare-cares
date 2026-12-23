require "spec_helper"
require_relative "../../../main"

RSpec.describe "API v1 suburbs" do
  describe "GET /api/v1/suburbs" do
    it "returns partial matches, case-insensitive, in alphabetical order" do
      create_aged_care(name: "A", location: "North Melbourne")
      create_aged_care(name: "B", location: "Northcote")
      create_aged_care(name: "C", location: "Richmond")
      get "/api/v1/suburbs?q=nor"
      expect(last_response.status).to eq(200)
      body = JSON.parse(last_response.body)
      expect(body["suburbs"]).to eq(["North Melbourne", "Northcote"])
    end

    it "deduplicates mixed-case entries, preferring the capitalised spelling" do
      create_aged_care(name: "A", location: "richmond")
      create_aged_care(name: "B", location: "Richmond")
      get "/api/v1/suburbs?q=rich"
      body = JSON.parse(last_response.body)
      expect(body["suburbs"]).to eq(["Richmond"])
    end

    it "returns at most 6 suburbs" do
      %w[Atown Btown Ctown Dtown Etown Ftown Gtown].each_with_index do |loc, i|
        create_aged_care(name: "Facility #{i}", location: loc)
      end
      get "/api/v1/suburbs?q=town"
      body = JSON.parse(last_response.body)
      expect(body["suburbs"].size).to eq(6)
    end

    it "returns an empty list when q is blank or missing" do
      create_aged_care(name: "A", location: "Richmond")
      get "/api/v1/suburbs?q="
      expect(JSON.parse(last_response.body)["suburbs"]).to eq([])
      get "/api/v1/suburbs"
      expect(JSON.parse(last_response.body)["suburbs"]).to eq([])
    end

    it "treats % as a literal character, not a wildcard" do
      create_aged_care(name: "A", location: "Richmond")
      get "/api/v1/suburbs", q: "%"
      body = JSON.parse(last_response.body)
      expect(body["suburbs"]).to eq([])
    end
  end
end
