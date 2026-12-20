RSpec.describe AgedCareService do
	 let(:aged_care) { AgedCare.create!(name: "Test Home", location: "North Melbourne", cost_cents: 10_000_000) }
	 let(:service) { Service.find_by!(name: "Food") }

	 it "belongs to an aged care and a service" do
 		 link = AgedCareService.create!(aged_care: aged_care, service: service)

 		 expect(link.aged_care).to eq(aged_care)
 		 expect(link.service).to eq(service)
 	end

	 it "is invalid without an aged care" do
 		 link = AgedCareService.new(service: service)
 		 expect(link).not_to be_valid
 	end

	 it "is invalid without a service" do
 		 link = AgedCareService.new(aged_care: aged_care)
 		 expect(link).not_to be_valid
 	end

	 it "does not allow the same facility and service to be linked twice" do
 		 AgedCareService.create!(aged_care: aged_care, service: service)
 		 duplicate = AgedCareService.new(aged_care: aged_care, service: service)

 		 expect(duplicate).not_to be_valid
 		 expect(duplicate.errors[:aged_care_id]).to be_present
 	end

	 it "is destroyed when its aged care is destroyed" do
 		 AgedCareService.create!(aged_care: aged_care, service: service)
 		 expect { aged_care.destroy }.to change(AgedCareService, :count).by(-1)
 	end
end
