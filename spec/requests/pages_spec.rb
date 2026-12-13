RSpec.describe "Static pages" do
  %w[/ /about /contact /login /signup].each do |path|
    it "renders #{path}" do
      get path
      expect(last_response.status).to eq(200)
    end
  end

  it "shows Sign Up and Log In links to visitors" do
    get "/"
    expect(last_response.body).to include('href="/signup"', 'href="/login"')
  end
end
