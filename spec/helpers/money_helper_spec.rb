RSpec.describe MoneyHelper do
  it "converts dollars to whole cents" do
    expect(described_class.dollars_to_cents("1234.56")).to eq(123_456)
    expect(described_class.dollars_to_cents("$1,234.56")).to eq(123_456)
    expect(described_class.dollars_to_cents("19.99")).to eq(1_999)
  end

  it "returns nil for anything that isn't a dollar amount" do
    ["", nil, "abc", "1.999"].each do |value|
      expect(described_class.dollars_to_cents(value)).to be_nil
    end
  end

  it "formats cents as dollars" do
    expect(described_class.format_money(123_456)).to eq("$1,234.56")
    expect(described_class.format_money(5)).to eq("$0.05")
    expect(described_class.format_money(0)).to eq("$0.00")
  end

  it "returns empty string for nil" do
    expect(described_class.format_money(nil)).to eq("")
  end

  it "converts cents to a decimal input string" do
    expect(described_class.cents_to_input(123_456)).to eq("1234.56")
    expect(described_class.cents_to_input(0)).to eq("0.00")
    expect(described_class.cents_to_input(nil)).to eq("")
  end
end
