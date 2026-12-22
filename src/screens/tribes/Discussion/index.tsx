import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { GlassCard } from '../../../components/GlassCard';
import { KeyboardAvoider } from '../../../components/KeyboardAvoider';

export const DiscussionScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <KeyboardAvoider safeAreaPadded style={styles.container}>
      {/* Background Glows */}
      <View
        style={[
          styles.ambientGlow,
          { top: 80, left: 40, backgroundColor: 'rgba(123, 77, 255, 0.15)' },
        ]}
      />
      <View
        style={[
          styles.ambientGlow,
          {
            bottom: 160,
            right: 40,
            backgroundColor: 'rgba(255, 64, 177, 0.1)',
          },
        ]}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="#cdbdff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Warehouse Protocol</Text>
        <TouchableOpacity style={styles.headerButton}>
          <MaterialCommunityIcons
            name="dots-horizontal"
            size={24}
            color="#cac3d8"
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Original Post */}
        <GlassCard style={styles.originalPostCard}>
          <View style={styles.opHeader}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDU098ey_5cP_zcVVKv0UQxxDfGqS3gUH4nndTdfwzEt0eTcSKwYZ__XMsuIGDUpQcR-JrMlPfy4cvS9CqwXBHcNy6zMjTaPvfspYkd6Cc2gpQ3i5fxEiE70LaaIZmxuDdxccNe7v4h-41ghmq6NvzUiWPug0UvMdqG62BTGsMhu9Y_rMQQZBtmLwq6fnoHd-u9gR7_wRyZeljvZ_G3UK14CHhOfxfMhmWKnxeseLYxsT0ThSqCns0CSohNPQD9tSEVn9Jx5aD0WMsN',
              }}
              style={styles.opAvatar}
            />
            <View>
              <View style={styles.opNameContainer}>
                <Text style={styles.opName}>@neon_prophet</Text>
                <View style={styles.opDot} />
              </View>
              <Text style={styles.opTime}>2 HOURS AGO • SECTOR 4</Text>
            </View>
          </View>

          <Text style={styles.opText}>
            The acoustic dampening in the lower warehouse levels failed during
            the 3AM set. The resulting bass resonance created a standing wave
            that literally shattered the visual projections. Highly destructive,
            incredibly beautiful. Anyone have the raw audio feed?
          </Text>

          <View style={styles.opMediaContainer}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJYT8pSDs75rDzYcjC5vE9c9fsdGiO9N6DqQ_crYbzVn1IE6GXMf5GDUVhcTBs0s-RSO-QqcVNYPxQQohuykKqQBhQNoC0m5jK9d8dYvashTvRIOV_eJBtJQHcmfFKY4PhUspvF08Ny8wiNeUsD_hBERBroyk0xYCvv5ZhPG4-XriiTohYSQHeSpAFU3f3cAmmz3_5VrPSrwNxdwTA8Ut3A_8n5PhEIUcUnDwk0kwwVVBlQw8_VzRJnm9ZhmNJtRwKN73Ykq3BDxCT',
              }}
              style={styles.opMedia}
            />
            <View style={styles.opMediaOverlay}>
              <MaterialCommunityIcons
                name="waveform"
                size={16}
                color="#cdbdff"
              />
              <Text style={styles.opMediaTag}>AUDIO EMBEDDED</Text>
            </View>
          </View>
        </GlassCard>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          {/* Comment 1 */}
          <View style={styles.commentContainer}>
            <View style={styles.commentAvatarContainer}>
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDAuJyKWQ5BdC0tE_kiHQW52deWnno67JcxYgTZjnlzMyk1SmsCO4TdBAJJqpZFn9YlmkSs6wpmO53jxqaVfA50ErBVLxofQSSY7aHHV3kKsSp8YDRWaykCIJ7oyG_8Krp_3VAETfYsL7XTbGlEaUw1La6geXx5YG-SmZyxW-iiGKbju68gRILMR3kWddZrjcVkNOUkzsi7bWSGxWRdOF6eiux-0dBqVarWmt-SjlGqieb9NRaSB_FdNnl1HVd01OmEvu5C_ObWS4Mm',
                }}
                style={styles.commentAvatar}
              />
              <View style={styles.onlineIndicator}>
                <View style={styles.onlineDot} />
              </View>
            </View>
            <View style={styles.commentContent}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentName}>@cybergirl_99</Text>
                <Text style={styles.commentTime}>1h</Text>
              </View>
              <Text style={styles.commentText}>
                Pretty sure it was an unreleased bootleg of "Void Resonance". I
                was by the west pillar and felt it in my teeth. The visuals
                shattering actually added to the set.
              </Text>
              <View style={styles.commentActions}>
                <TouchableOpacity style={styles.commentAction}>
                  <MaterialCommunityIcons
                    name="heart-outline"
                    size={16}
                    color="#cac3d8"
                  />
                  <Text style={styles.commentActionText}>124</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.commentAction}>
                  <MaterialCommunityIcons
                    name="reply"
                    size={16}
                    color="#cac3d8"
                  />
                  <Text style={styles.commentActionText}>Reply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Nested Reply */}
          <View style={[styles.commentContainer, styles.nestedReply]}>
            <View style={styles.commentAvatarContainer}>
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBUTFhELNFzn-iDDplyJUJXcRhy6kNStKNPOEUeV-RWo2ZwoPf3zv3m0EVeENgMW6K0N-B61qqRc9geyVmdU_Wx90GDiiUlimYzwM_2n9LgQDz3VqXciMvPTK-jfjropZdrBf_ChLoqz7VuAUeY-pu3PRigbLML64bU5YlXWYepXU5YJfUXecu6L4M3oODfKfLGuSgZV8ms13ZAlpLR_2Zx30D-JXsVA_SWRX2CJ_SZSjj7GXA4pW2fBFxgKgLSXYVdFVugLYBa4VxK',
                }}
                style={[
                  styles.commentAvatar,
                  { width: 32, height: 32, borderRadius: 16 },
                ]}
              />
            </View>
            <View style={styles.commentContent}>
              <View style={styles.commentHeader}>
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                >
                  <Text style={styles.commentName}>@sys_admin</Text>
                  <View style={styles.creatorBadge}>
                    <Text style={styles.creatorBadgeText}>CREATOR</Text>
                  </View>
                </View>
                <Text style={styles.commentTime}>45m</Text>
              </View>
              <Text style={styles.commentText}>
                Can confirm it was "Void Resonance" (V2 mix). I managed to pull
                the stems before the rig went down. Uploading to the secure
                server shortly.
              </Text>
              <View style={styles.commentActions}>
                <TouchableOpacity style={styles.commentAction}>
                  <MaterialCommunityIcons
                    name="heart"
                    size={16}
                    color="#ffafd3"
                  />
                  <Text
                    style={[styles.commentActionText, { color: '#ffafd3' }]}
                  >
                    89
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Comment 3 */}
          <View style={styles.commentContainer}>
            <View style={styles.commentAvatarContainer}>
              <View style={[styles.commentAvatar, styles.placeholderAvatar]}>
                <Text style={styles.placeholderAvatarText}>K</Text>
              </View>
            </View>
            <View style={styles.commentContent}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentName}>@k_dash</Text>
                <Text style={styles.commentTime}>10m</Text>
              </View>
              <Text style={styles.commentText}>
                The visual artifacts it left on the LED panels looked like
                fragmented code. Peak industrial aesthetic.
              </Text>
              <View style={styles.commentActions}>
                <TouchableOpacity style={styles.commentAction}>
                  <MaterialCommunityIcons
                    name="heart-outline"
                    size={16}
                    color="#cac3d8"
                  />
                  <Text style={styles.commentActionText}>12</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.commentAction}>
                  <MaterialCommunityIcons
                    name="reply"
                    size={16}
                    color="#cac3d8"
                  />
                  <Text style={styles.commentActionText}>Reply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Input Area */}
      <View
        style={[styles.inputContainer, { paddingBottom: insets.bottom || 16 }]}
      >
        <View style={styles.inputDivider} />
        <View style={styles.inputWrapper}>
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Add to the frequency..."
              placeholderTextColor="rgba(202, 195, 216, 0.4)"
            />
            <TouchableOpacity style={styles.micButton}>
              <MaterialCommunityIcons
                name="microphone"
                size={20}
                color="#cac3d8"
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.sendButton}>
            <MaterialCommunityIcons
              name="send"
              size={20}
              color="#fff"
              style={{ marginLeft: 2 }}
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#131313',
  },
  ambientGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    filter: 'blur(50px)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: 'rgba(19,19,19,0.8)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    zIndex: 10,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    fontFamily: 'Sora',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e5e2e1',
  },
  scrollContent: {
    padding: 16,
  },
  originalPostCard: {
    padding: 20,
    marginBottom: 32,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
  },
  opHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  opAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(123, 77, 255, 0.3)',
  },
  opNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  opName: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e5e2e1',
  },
  opDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff40b1',
  },
  opTime: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#494456',
  },
  opText: {
    fontFamily: 'Sora',
    fontSize: 16,
    color: '#cac3d8',
    lineHeight: 24,
    marginBottom: 20,
  },
  opMediaContainer: {
    height: 96,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  opMedia: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  opMediaOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  opMediaTag: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#cdbdff',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(73, 68, 86, 0.3)',
    marginBottom: 32,
  },
  commentsSection: {
    gap: 32,
  },
  commentContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  nestedReply: {
    marginLeft: 48,
    paddingLeft: 16,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.05)',
  },
  commentAvatarContainer: {
    position: 'relative',
  },
  commentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  placeholderAvatar: {
    backgroundColor: '#353534',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderAvatarText: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#cac3d8',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#131313',
    justifyContent: 'center',
    alignItems: 'center',
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cdbdff',
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentName: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e5e2e1',
  },
  creatorBadge: {
    backgroundColor: 'rgba(123, 77, 255, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  creatorBadgeText: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    color: '#cdbdff',
    fontWeight: 'bold',
  },
  commentTime: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: 'rgba(202, 195, 216, 0.6)',
  },
  commentText: {
    fontFamily: 'Sora',
    fontSize: 15,
    color: '#cac3d8',
    lineHeight: 22,
    marginBottom: 12,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 24,
  },
  commentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  commentActionText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#cac3d8',
  },
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(14, 14, 16, 0.6)',
  },
  inputDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  textInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(19, 19, 19, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    paddingHorizontal: 20,
  },
  textInput: {
    flex: 1,
    height: 48,
    color: '#e5e2e1',
    fontFamily: 'Sora',
    fontSize: 16,
  },
  micButton: {
    padding: 8,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#7b4dff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
  },
});
