import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import ChatInbox from '~/components/chat/ChatInbox.vue'

const state = vi.hoisted(() => ({ items: null as any, unread: null as any, mutate: vi.fn() }))
vi.mock('~/composables/useNotifications', () => ({
  useNotificationInbox: () => ({ items: state.items, unreadCount: state.unread, isLoading: false, isError: false, hasNextPage: false }),
  useMarkNotificationsRead: () => ({ mutate: state.mutate, isPending: ref(false) }),
}))
vi.mock('~/composables/usePushNotifications', () => ({ usePushNotifications: () => ({ status: 'on', isChecked: true }) }))
vi.mock('~/composables/useChat', () => ({ useChatWindow: () => ({ close: vi.fn() }) }))

function render() {
  return mount(ChatInbox, { global: { stubs: { Button: { template: '<button><slot /></button>' } } } })
}

beforeEach(() => {
  state.items = ref([{ id: 'one', title: 'New order', kind: 'order', createdAt: new Date().toISOString(), readAt: null }])
  state.unread = ref(1)
  state.mutate.mockReset()
})

describe('notification read state', () => {
  it('does not mark notifications read on opening, refresh, or closing', async () => {
    const wrapper = render()
    state.items.value = [...state.items.value]
    await flushPromises()
    wrapper.unmount()
    expect(state.mutate).not.toHaveBeenCalled()
  })

  it('marks all explicitly and removes unread highlighting when read state updates', async () => {
    const wrapper = render()
    await wrapper.findAll('button').find(b => b.text().includes('Mark all read'))!.trigger('click')
    expect(state.mutate).toHaveBeenCalledWith({}, expect.objectContaining({ onError: expect.any(Function) }))
    state.items.value = [{ ...state.items.value[0], readAt: new Date().toISOString() }]
    state.unread.value = 0
    await flushPromises()
    expect(wrapper.text()).toContain('All read')
    expect(wrapper.find('li button').classes()).not.toContain('bg-band')
    expect(wrapper.text()).not.toContain('New:')
    wrapper.unmount()
  })

  it('marks only the clicked notification', async () => {
    const wrapper = render()
    await wrapper.find('li button').trigger('click')
    expect(state.mutate).toHaveBeenCalledWith({ ids: ['one'] }, expect.objectContaining({ onError: expect.any(Function) }))
    wrapper.unmount()
  })
})
