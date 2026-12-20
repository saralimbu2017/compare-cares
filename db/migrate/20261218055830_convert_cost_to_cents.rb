# Money must never be a float: 0.1 + 0.2 != 0.3 in floating point.
# Store whole cents in a bigint plus an ISO 4217 currency code.
class ConvertCostToCents < ActiveRecord::Migration[8.1]
  def up
    add_column :aged_cares, :cost_cents, :bigint
    add_column :aged_cares, :currency, :string, limit: 3, null: false, default: "AUD"

    # Cast to numeric before multiplying, so float noise is rounded away.
    execute "UPDATE aged_cares SET cost_cents = ROUND(cost::numeric * 100)"

    change_column_null :aged_cares, :cost_cents, false # fails loudly if any facility has no cost
    remove_check_constraint :aged_cares, name: "aged_cares_cost_not_negative"
    remove_column :aged_cares, :cost

    add_check_constraint :aged_cares, "cost_cents >= 0", name: "aged_cares_cost_cents_not_negative"
    add_check_constraint :aged_cares, "currency ~ '^[A-Z]{3}$'", name: "aged_cares_currency_iso_code"
  end

  def down
    add_column :aged_cares, :cost, :float
    execute "UPDATE aged_cares SET cost = cost_cents / 100.0"
    add_check_constraint :aged_cares, "cost IS NULL OR cost >= 0", name: "aged_cares_cost_not_negative"

    remove_check_constraint :aged_cares, name: "aged_cares_currency_iso_code"
    remove_check_constraint :aged_cares, name: "aged_cares_cost_cents_not_negative"
    remove_column :aged_cares, :currency
    remove_column :aged_cares, :cost_cents
  end
end
