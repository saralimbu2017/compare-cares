RSpec.describe "Adding an aged care facility" do
  let(:user) { create_user }

  it "redirects visitors to the login page" do
    get "/services"
    expect(last_response.location).to end_with("/login")

    post "/services", name: "Sneaky Care", location: "North Melbourne"
    expect(last_response.location).to end_with("/login")
    expect(AgedCare.count).to eq(0)
  end

  context "when logged in" do
    before { log_in(user) }

    it "lists the available services" do
      get "/services"
      expect(last_response.status).to eq(200)
      expect(last_response.body).to include("Physio Therapy", "Swimming Pool")
    end

    it "saves the facility with its services, owner, rating and cost" do
      post "/services",
           name: "Roses Resthome",
           location: "North Melbourne",
           cost: "212500",
           service: { "Food" => "1", "Gym" => "4", "Outings" => "8" }

      expect(last_response).to be_redirect

      aged_care = AgedCare.last
      expect(aged_care.name).to eq("Roses Resthome")
      expect(aged_care.user).to eq(user)
      expect(aged_care.services.pluck(:name)).to contain_exactly("Food", "Gym", "Outings")
      expect(aged_care.rating).to eq(3)
      expect(aged_care.cost_cents).to eq(21_250_000)
    end

    it "accepts a facility with no services ticked" do
      post "/services", name: "Basic Care", location: "South Melbourne", cost: "50000"

      expect(last_response).to be_redirect
      expect(AgedCare.last.rating).to eq(0)
    end

    it "ignores service names that do not exist" do
      post "/services", name: "Basic Care", location: "South Melbourne", cost: "50000",
                        service: { "Food" => "1", "Helipad" => "99" }

      expect(AgedCare.last.services.pluck(:name)).to eq(["Food"])
    end

    it "shows errors and saves nothing when the name is missing" do
      post "/services", name: "", location: "North Melbourne"

      expect(last_response.status).to eq(422)
      expect(last_response.body).to match(/Name can.{1,6}t be blank/)
      expect(AgedCare.count).to eq(0)
    end

    it "cost is not corrupted when editing without changes" do
      post "/services", name: "Stable Care", location: "North Melbourne", cost: "1000.00"
      facility = AgedCare.last
      expect(facility.cost_cents).to eq(100_000)

      patch "/services/#{facility.id}",
            name: facility.name,
            location: facility.location,
            cost: format("%.2f", facility.cost_cents / 100.0)

      expect(AgedCare.find(facility.id).cost_cents).to eq(100_000)
    end
  end
end
