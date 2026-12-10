# Leaf UI Mobile Composition Patterns

Six canonical mobile page skeletons. Fetch full interactive TSX details via `node <skill-directory>/scripts/docs.mjs --template <name>`.

## 1. Settings & Profile Editing (`--template settings`)

Gray page background (`--leaf-m-surface-muted`) + `NavBar` + grouped white `Form` cards + full-row avatar upload + `ActionSheet` + `Switch` / `Picker` rows.

```tsx
<div className="page-shell">
  <NavBar title="账户与设置" onBack={goBack} />
  <Form surface="white">
    <FormGroup title="个人资料">
      <FormItem label="头像" center onClick={() => avatarRef.current?.trigger()}>
        <ImageUploader ref={avatarRef} value={avatar} onChange={setAvatar} maxCount={1} itemSize={48} shape="circle" />
      </FormItem>
      <FormItem label="昵称">
        <Input value={name} onChange={setName} placeholder="请输入昵称" />
      </FormItem>
      <FormItem label="所在城市" placeholder="请选择" onClick={() => setCityOpen(true)}>
        {cityLabel}
      </FormItem>
    </FormGroup>
    <FormGroup title="通知偏好">
      <FormItem label="消息推送">
        <Switch checked={notify} onChange={setNotify} />
      </FormItem>
    </FormGroup>
  </Form>
</div>
```

## 2. Immersive Profile with Scroll-Linked NavBar (`--template profile`)

Full-bleed header artwork sitting behind a `fixed` transparent `NavBar` whose opacity fades in continuously with scroll progress, plus `Tabs`, gallery `ImagePreview` and `TabBar`.

```tsx
<NavBar
  fixed
  backgroundOpacity={scrollProgress}
  titleOpacity={scrollProgress}
  title="个人主页"
  onBack={goBack}
/>
{/* Full-bleed cover artwork -> profile header -> Tabs -> photo grid opening ImagePreview -> fixed TabBar */}
```

## 3. Multi-Filter & Search List (`--template filter-list`)

Fixed top header stack (`NavBar` + aligned `SearchBar` + `FilterBar` with auto-pinned right clear button via `FilterBarTags`), feeding a side filter drawer (`Popup position="right"` + `Selector` + `<ActionBar safeArea={false} />`), sort `ActionSheet` and multi-column `Picker`.

```tsx
<div className="filter-page">
  <div className="filter-page__header">
    <NavBar title="作品筛选" onBack={goBack} />
    <SearchBar value={kw} onChange={setKw} showCancel />
    <FilterBar items={filterItems} tags={selectedTags} onRemoveTag={removeTag} onClearTags={clearAll} />
  </div>
  <div className="filter-page__scroll">
    <PullToRefresh onRefresh={reload}>
      {cards}
      <InfiniteScroll disabled={refreshing} hasMore={hasMore} loadMore={loadMore} />
    </PullToRefresh>
  </div>
</div>
```

## 4. Feed & Tabbed Refresh List (`--template feed`)

Seamless borderless `NavBar` + `Tabs` pinned above an isolated scrollable list container combining `PullToRefresh`, `InfiniteScroll` and `Tag` chips—`Tabs` never scroll or bounce with pull gestures.

```tsx
<div className="feed-page">
  <NavBar title="发现" />
  <Tabs activeKey={tab} onChange={setTab} items={tabHeaders} />
  <div className="feed-page__body">
    <PullToRefresh onRefresh={onRefresh}>
      {posts.map(renderCard)}
      <InfiniteScroll key={refreshKey} disabled={refreshing} hasMore={hasMore} loadMore={loadNext} />
    </PullToRefresh>
  </div>
  <TabBar fixed items={navItems} activeKey="discover" onChange={switchTab} />
</div>
```

## 5. Booking & Picker Flow (`--template booking`)

`Calendar` range selection + `DatePicker` (including `precision="time"`) + `CheckList` options + bottom `ActionBar` showing summary pricing (`extra`) alongside primary CTA + detail `Popup position="bottom"`.

## 6. Feedback & Submission Result (`--template feedback`)

`Form` with `Selector` issue tags + `TextArea` (`showCount` / `autoSize`) + multi-photo `ImageUploader` (tap photo for `ActionSheet` replace/delete) + fading loading `Button` -> switches to `Result status="success"` upon completion.

## 7. Imperative App Root Providers (`--guide getting-started`)

Mount providers once at app root so hooks work anywhere without manual dialog state boilerplate:

```tsx
<MobilePortalProvider>
  <MobileToastProvider>
    <MobileConfirmProvider>
      <MobileImagePreviewProvider>{children}</MobileImagePreviewProvider>
    </MobileConfirmProvider>
  </MobileToastProvider>
</MobilePortalProvider>
```
