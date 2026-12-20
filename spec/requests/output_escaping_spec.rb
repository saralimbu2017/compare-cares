RSpec.describe "XSS protection" do
  let(:script) { "<script>alert(1)</script>" }

  describe "stored XSS — facility name in page output" do
    let!(:xss_facility) { create_aged_care(name: script, location: "North Melbourne") }

    it "escapes the name on the listings page" do
      post "/listings", location: "North Melbourne"
      expect(last_response.body).not_to include(script)
      expect(last_response.body).to include("&lt;script&gt;")
    end

    it "escapes the name on GET /compare" do
      get "/compare"
      expect(last_response.body).not_to include(script)
      expect(last_response.body).to include("&lt;script&gt;")
    end

    it "escapes the name on POST /compare" do
      post "/compare", ids_selected: xss_facility.id.to_s
      expect(last_response.body).not_to include(script)
      expect(last_response.body).to include("&lt;script&gt;")
    end

    it "escapes the name on GET /compares" do
      get "/compares"
      expect(last_response.body).not_to include(script)
      expect(last_response.body).to include("&lt;script&gt;")
    end

    it "escapes the name on POST /compares" do
      post "/compares", ids_selected: xss_facility.id.to_s
      expect(last_response.body).not_to include(script)
      expect(last_response.body).to include("&lt;script&gt;")
    end

    it "escapes the name on the details page" do
      original = ENV.fetch("GOOGLE_MAPS_API_KEY", nil)
      ENV["GOOGLE_MAPS_API_KEY"] = nil
      get "/details/#{xss_facility.id}"
      expect(last_response.body).not_to include(script)
      expect(last_response.body).to include("&lt;script&gt;")
    ensure
      ENV["GOOGLE_MAPS_API_KEY"] = original
    end
  end

  describe "reflected XSS — search term echoed on /listings" do
    it "escapes the location echoed back in the page" do
      post "/listings", location: script
      expect(last_response.body).not_to include(script)
      expect(last_response.body).to include("&lt;script&gt;")
    end
  end
end
