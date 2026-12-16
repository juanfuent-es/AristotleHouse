# The people of the House and what each one did in a project. Projects are still YAML
# (config/content/projects.yml), so a contribution names its project by slug.
class CreateArtists < ActiveRecord::Migration[8.1]
  def change
    create_table :artists, id: :uuid do |t|
      t.string :name, limit: 80, null: false
      t.string :slug, null: false
      t.string :role, limit: 80, null: false
      t.string :social_url
      t.string :bust, comment: "GLB, in private storage"
      t.integer :position, default: 0, null: false
      t.boolean :published, default: false, null: false
      t.boolean :sample, default: false, null: false, comment: "positioning content"
      t.timestamps
      t.index :slug, unique: true
    end

    create_table :contributions, id: :uuid do |t|
      t.references :artist, type: :uuid, null: false, foreign_key: true, index: false
      t.string :project_slug, null: false
      t.string :contribution, limit: 80, default: "", null: false
      t.timestamps
      t.index [:artist_id, :project_slug], unique: true
      t.index :project_slug
    end
  end
end
