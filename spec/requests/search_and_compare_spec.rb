RSpec.describe "Searching and comparing facilities" do
  let!(:lillies) { create_aged_care(name: "Lillies Aged Care", location: "North Melbourne", cost_cents: 100_000) }
  let!(:roses)   { create_aged_care(name: "Roses Resthome", location: "North Melbourne", cost_cents: 212_500) }
  let!(:harbour) { create_aged_care(name: "Harbour View", location: "South Melbourne", cost_cents: 150_000) }

  describe "POST /listings" do
    it "shows only facilities in the searched suburb" do
      post "/listings", location: "North Melbourne"

      expect(last_response.status).to eq(200)
      expect(last_response.body).to include("Lillies Aged Care", "Roses Resthome")
      expect(last_response.body).not_to include("Harbour View")
    end

    it "ignores case and surrounding spaces" do
      post "/listings", location: "  north melbourne "
      expect(last_response.body).to include("Lillies Aged Care")
    end

    it "renders an empty list when nothing matches" do
      post "/listings", location: "Perth"
      expect(last_response.status).to eq(200)
      expect(last_response.body).not_to include("Lillies Aged Care")
    end
  end

  it "renders GET /listings without a search" do
    get "/listings"
    expect(last_response.status).to eq(200)
  end

  describe "POST /compares" do
    it "shows the selected facilities side by side" do
      post "/compares", ids_selected: "#{lillies.id},#{harbour.id}"

      expect(last_response.status).to eq(200)
      expect(last_response.body).to include("Lillies Aged Care", "Harbour View")
      expect(last_response.body).not_to include("Roses Resthome")
    end

    it "ignores ids that do not exist instead of crashing" do
      post "/compares", ids_selected: "#{lillies.id},9999"

      expect(last_response.status).to eq(200)
      expect(last_response.body).to include("Lillies Aged Care")
    end

    it "handles an empty selection" do
      post "/compares", ids_selected: ""
      expect(last_response.status).to eq(200)
    end
  end

  describe "POST /compare" do
    it "shows the selected facilities" do
      post "/compare", ids_selected: roses.id.to_s
      expect(last_response.status).to eq(200)
      expect(last_response.body).to include("Roses Resthome")
    end
  end
end
