RSpec.describe Service do
	 it "is seeded with a fixed list of service types" do
 		 expect(Service.count).to be >= 8
 		 expect(Service.pluck(:name)).to include("Food", "Gym", "Physio Therapy", "Swimming Pool")
 	end

	 it "has a name" do
 		 expect(Service.first.name).to be_present
 	end

	 it "can be associated with aged care facilities through aged_care_services" do
 		 food = Service.find_by!(name: "Food")
 		 aged_care = AgedCare.create!(name: "Test Home", location: "North Melbourne", cost_cents: 50_000)
 		 aged_care.services << food

 		 expect(aged_care.reload.services).to include(food)
 		 expect(AgedCareService.where(aged_care: aged_care, service: food).count).to eq(1)
 	end

	 it "can be shared across multiple facilities" do
 		 food = Service.find_by!(name: "Food")
 		 home_a = AgedCare.create!(name: "Home A", location: "North Melbourne", cost_cents: 50_000)
 		 home_b = AgedCare.create!(name: "Home B", location: "South Melbourne", cost_cents: 50_000)

 		 home_a.services << food
 		 home_b.services << food

 		 expect(home_a.services).to include(food)
 		 expect(home_b.services).to include(food)
 	end
end
