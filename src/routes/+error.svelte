<script lang="ts">
	import ErrorComponent from '#lib/components/common/ErrorComponent.svelte';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>rezeptly</title>
</svelte:head>

<ErrorComponent error={page.error} status={page.status} />
