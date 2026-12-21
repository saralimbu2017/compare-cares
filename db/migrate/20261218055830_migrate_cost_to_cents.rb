class MigrateCostToCents < ActiveRecord::Migration[8.1]
  def up
    add_column :aged_cares, :cost_cents, :bigint, null: false, default: 0
    execute "UPDATE aged_cares SET cost_cents = ROUND(cost * 100)::bigint WHERE cost IS NOT NULL"
    remove_check_constraint :aged_cares, name: "aged_cares_cost_not_negative"
    remove_column :aged_cares, :cost
    change_column_default :aged_cares, :cost_cents, nil
    add_check_constraint :aged_cares, "cost_cents >= 0", name: "aged_cares_cost_cents_not_negative"

    add_column :aged_cares, :currency, :string, limit: 3, null: false, default: "AUD"
    add_check_constraint :aged_cares, "currency::text ~ '^[A-Z]{3}$'::text",
                         name: "aged_cares_currency_iso_code"
  end

  def down
    remove_check_constraint :aged_cares, name: "aged_cares_currency_iso_code"
    remove_column :aged_cares, :currency

    remove_check_constraint :aged_cares, name: "aged_cares_cost_cents_not_negative"
    add_column :aged_cares, :cost, :float
    execute "UPDATE aged_cares SET cost = cost_cents::float / 100"
    remove_column :aged_cares, :cost_cents
    add_check_constraint :aged_cares, "cost IS NULL OR cost >= 0::double precision",
                         name: "aged_cares_cost_not_negative"
  end
end
