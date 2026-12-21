RSpec.describe "Compare selection pages" do
	 let!(:lillies) { create_aged_care(name: "Lillies Aged Care", location: "North Melbourne") }
	 let!(:roses)   { create_aged_care(name: "Roses Resthome",   location: "South Melbourne") }

	 describe "GET /compare" do
 		 it "renders the selection form listing all facilities" do
  			 get "/compare"

  			 expect(last_response.status).to eq(200)
  			 expect(last_response.body).to include("Lillies Aged Care", "Roses Resthome")
  		end
 	end

	 describe "GET /compares" do
 		 it "renders the selection form listing all facilities" do
  			 get "/compares"

  			 expect(last_response.status).to eq(200)
  			 expect(last_response.body).to include("Lillies Aged Care", "Roses Resthome")
  		end
 	end

	 describe "POST /compare" do
 		 it "shows only the selected facilities" do
  			 post "/compare", ids_selected: lillies.id.to_s

  			 expect(last_response.status).to eq(200)
  			 expect(last_response.body).to include("Lillies Aged Care")
  			 expect(last_response.body).not_to include("Roses Resthome")
  		end

 		 it "shows services for each selected facility" do
  			 gym = Service.find_by!(name: "Gym")
  			 lillies.services << gym

  			 post "/compare", ids_selected: lillies.id.to_s

  			 expect(last_response.body).to include("Gym")
  		end

 		 it "handles an empty selection without crashing" do
  			 post "/compare", ids_selected: ""
  			 expect(last_response.status).to eq(200)
  		end

 		 it "ignores ids that do not exist" do
  			 post "/compare", ids_selected: "#{lillies.id},9999"

  			 expect(last_response.status).to eq(200)
  			 expect(last_response.body).to include("Lillies Aged Care")
  		end
 	end

	 describe "POST /compares" do
 		 it "shows services for each selected facility" do
  			 food = Service.find_by!(name: "Food")
  			 roses.services << food

  			 post "/compares", ids_selected: roses.id.to_s

  			 expect(last_response.status).to eq(200)
  			 expect(last_response.body).to include("Roses Resthome", "Food")
  		end
 	end
end
