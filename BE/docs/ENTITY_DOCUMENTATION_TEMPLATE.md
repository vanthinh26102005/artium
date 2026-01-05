# Entity Documentation Template

## Minimal Standard for All Entities

### Class-Level Comment
```typescript
/**
 * [Entity Name]
 * [Single line describing what this entity does/stores]
 */
```

### Field-Level Comment
```typescript
/**
 * [Field purpose/description]
 * @reference Entity.field (only for foreign keys)
 */
```

## Examples

### Class Example
```typescript
/**
 * User
 * Stores user accounts for authentication and platform access
 */
@Entity({ name: 'users' })
export class User extends AbstractEntity {
```

### Field Examples
```typescript
/**
 * User's unique email address for login
 */
@Column({ type: 'varchar', length: 320, unique: true })
email!: string;

/**
 * Foreign key to parent folder
 * @reference ArtworkFolder.id
 */
@Column({ name: "parent_id", type: "uuid", nullable: true })
parentId?: string;

/**
 * Physical dimensions (height, width, depth, unit)
 */
@Column({ type: "json", nullable: true })
dimensions?: Dimensions;

/**
 * Relationship to parent folder
 * @reference ArtworkFolder
 */
@ManyToOne(() => ArtworkFolder, (folder) => folder.children, {
  nullable: true,
  onDelete: "CASCADE",
})
parent: ArtworkFolder | null;
```

## Rules

1. **Classes:** One line only - what it stores/does
2. **Fields:** Brief purpose + @reference for FKs only
3. **No verbose details:** No use cases, no lifecycle docs, no business rules
4. **Let code speak:** Decorators show constraints, types show structure
