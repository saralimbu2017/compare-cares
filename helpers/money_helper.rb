require "bigdecimal"

module MoneyHelper
  DOLLARS = /\A-?\d{1,12}(\.\d{1,2})?\z/

  module_function

  # "1,234.56" => 123456. Returns nil if it isn't a valid dollar amount.
  def dollars_to_cents(value)
    text = value.to_s.delete("$, ")
    (BigDecimal(text) * 100).to_i if text.match?(DOLLARS)
  end

  # 123456 => "$1,234.56"
  def format_money(cents)
    return "" if cents.nil?

    dollars, remainder = cents.divmod(100)
    with_commas = dollars.to_s.gsub(/(\d)(?=(\d{3})+\z)/, '\1,')
    format("$%<amount>s.%<cents>02d", amount: with_commas, cents: remainder)
  end

  # 123456 => "1234.56" — the value a cost input field should display.
  def cents_to_input(cents)
    return "" if cents.nil?

    format("%.2f", cents / 100.0)
  end
end
