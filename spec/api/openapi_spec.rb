require "spec_helper"
require "yaml"
require_relative "../../main"

# Fails when the API's routes or Facility fields stop matching docs/openapi.yaml.
# The React app's TypeScript types are generated from that file.
RSpec.describe "docs/openapi.yaml" do
  let(:api_description) { YAML.load_file(File.expand_path("../../docs/openapi.yaml", __dir__)) }

  it "documents every API route, and nothing else" do
    documented = api_description["paths"].flat_map { |path, verbs| verbs.keys.map { |verb| "#{verb.upcase} #{path}" } }
    actual = Api::V1.routes.except("HEAD").flat_map do |verb, routes|
      routes.map { |pattern, *| "#{verb} #{pattern.to_s.gsub(/:(\w+)/, '{\1}')}" }
    end

    expect(actual).to match_array(documented)
  end

  it "lists exactly the fields the serializer returns" do
    schema = api_description.dig("components", "schemas", "Facility")
    fields = FacilitySerializer.call(create_aged_care).keys.map(&:to_s)

    expect(schema["properties"].keys).to match_array(fields)
    expect(schema["required"]).to match_array(fields)
  end
end
