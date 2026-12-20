# Recreates the tables that schema.sql used to build, with the constraints
# that file was missing: NOT NULL on required columns, foreign keys on every
# reference, and indexes for the lookups the app does.
class CreateInitialSchema < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :email, null: false, limit: 200
      t.string :password_digest, null: false
      t.timestamps
    end
    # User downcases emails before saving, so a plain unique index is enough.
    add_index :users, :email, unique: true

    create_table :services do |t|
      t.string :name, null: false
    end
    add_index :services, :name, unique: true

    create_table :aged_cares do |t|
      t.string :name, null: false, limit: 200
      t.string :location, null: false, limit: 200
      t.float :cost # becomes cost_cents in the money-in-cents step
      t.integer :rating, null: false, default: 0
      t.text :image
      t.references :user, null: true, foreign_key: true # seeded facilities have no owner
      t.timestamps
      t.check_constraint "cost IS NULL OR cost >= 0", name: "aged_cares_cost_not_negative"
    end

    create_table :aged_care_services do |t|
      t.references :aged_care, null: false, index: false, foreign_key: { on_delete: :cascade }
      t.references :service, null: false, foreign_key: true
    end
    # Also serves lookups by aged_care_id, so no separate index is needed.
    add_index :aged_care_services, [:aged_care_id, :service_id], unique: true
  end
end
