RSpec.describe "React app" do
  before do
    # CI has no frontend build, so stand in for the built page.
    allow(File).to receive(:read).and_call_original
    allow(File).to receive(:read).with("frontend/dist/index.html").and_return('<div id="root"></div>')
  end

  it "serves the React SPA at / and at any client-side route" do
    ["/", "/results", "/my-homes", "/login"].each do |path|
      get path

      expect(last_response.status).to eq(200)
      expect(last_response["content-type"]).to include("text/html")
      expect(last_response.body).to include('id="root"')
    end
  end
end
